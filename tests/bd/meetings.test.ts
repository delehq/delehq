import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtureStore } from "./store-fixture";
import { syncCalendar, coordinateMeeting } from "../../lib/bd/meetings";
import { checked, settings } from "../../lib/bd/store";
import { DeferredError } from "../../lib/bd/config";
import type { Task } from "../../lib/bd/types";
import type { googleRequest } from "../../lib/bd/google";

test("calendar reconciliation uses real provider acceptance, removes cancellations and preserves the briefing", async () => {
  const { db, pg } = await fixtureStore();
  const previous = process.env.BD_CALENDAR_ID;
  const previousActivation = process.env.BD_PRODUCTION_ENABLED;
  process.env.BD_CALENDAR_ID = "fixture-calendar";
  try {
    const company = checked(
      await db
        .from("bd_companies")
        .insert({
          name: "Synthetic meeting company",
          domain: "example.com",
          website: "https://example.com",
        })
        .select()
        .single(),
    );
    const contact = checked(
      await db
        .from("bd_contacts")
        .insert({
          company_id: company.id,
          name: "Synthetic CTO",
          role: "CTO",
          email: "cto@example.com",
          source_url: "https://example.com/team",
          evidence: "CTO: cto@example.com",
          lawful_basis: "business_interest",
          verified_at: new Date().toISOString(),
        })
        .select()
        .single(),
    );
    const lead = checked(
      await db
        .from("bd_opportunities")
        .insert({
          company_id: company.id,
          contact_id: contact.id,
          source_url: "https://example.com/project",
          fingerprint: "meeting-fixture",
          title: "Synthetic backend project",
          requirements: "Build a software API for existing business systems",
          estimated_value_usd: 10000,
          evidence: [{url:"https://example.com/project",excerpt:"Open software API development contract. Budget USD 10000"}],
          score: 90,
          qualified_at: new Date().toISOString(),
          status: "meeting_requested",
        })
        .select()
        .single(),
    );
    const conv = checked(
      await db
        .from("bd_conversations")
        .insert({
          opportunity_id: lead.id,
          contact_id: contact.id,
          subject: "Synthetic meeting",
        })
        .select()
        .single(),
    );
    const start = new Date(Date.now() + 86400000).toISOString(),
      end = new Date(Date.now() + 88200000).toISOString();
    checked(
      await db
        .from("bd_meetings")
        .insert({
          conversation_id: conv.id,
          provider_event_id: "fixture-google-event",
          starts_at: start,
          ends_at: end,
          timezone: "UTC",
          attendee_email: contact.email,
          event_url: "https://calendar.google.com/fixture",
        }),
    );
    let responseStatus = "needsAction",
      eventStatus = "confirmed";
    const cfg = await settings(db);
    checked(await db.from("bd_settings").update({ config: {
      ...cfg, mode: "production", paused: false, domain_ready: true,
      provider_terms_verified: true, postal_address: "Synthetic test address",
      approved_countries: ["US"],
    } }).eq("id", true));
    checked(await db.from("bd_companies").update({country: "US"}).eq("id", company.id));
    checked(await db.from("bd_messages").insert({
      conversation_id: conv.id, direction: "inbound", kind: "reply", sender: contact.email,
      recipient: "assistant@deledev.example", subject: "Confirm meeting", body: `yes ${start}`,
      status: "received", dedupe_key: "meeting-selection",
    }));
    process.env.BD_PRODUCTION_ENABLED = "true";
    let calendarCalls = 0;
    await assert.rejects(coordinateMeeting(db, {} as Task, conv.id, (async (path: string) => {
      calendarCalls++;
      assert.equal(path, "calendar/v3/freeBusy");
      return { calendars: {} };
    }) as typeof googleRequest), DeferredError);
    assert.equal(calendarCalls, 1);
    assert.equal(checked(await db.from("bd_messages").select().eq("direction", "outbound")).length, 0);
    const calendar = (async () => ({
      id: "fixture-google-event",
      status: eventStatus,
      htmlLink: "https://calendar.google.com/fixture",
      start: { dateTime: start },
      end: { dateTime: end },
      attendees: [{ email: contact.email, responseStatus }],
    })) as typeof googleRequest;
    await syncCalendar(db, calendar);
    assert.equal(
      checked(await db.from("bd_meetings").select().single()).status,
      "proposed",
    );
    responseStatus = "accepted";
    await syncCalendar(db, calendar);
    const confirmed = checked(await db.from("bd_meetings").select().single());
    assert.equal(confirmed.status, "confirmed");
    assert.equal(confirmed.attendee_accepted, true);
    assert.ok(
      (confirmed.briefing as { discovery_questions: unknown[] })
        .discovery_questions.length,
    );
    assert.equal(
      (
        checked(await db.rpc("bd_metrics", {})) as {
          confirmed_meetings: number;
        }
      ).confirmed_meetings,
      1,
    );
    eventStatus = "cancelled";
    await syncCalendar(db, calendar);
    assert.equal(
      checked(await db.from("bd_meetings").select().single()).status,
      "cancelled",
    );
    assert.equal(
      (
        checked(await db.rpc("bd_metrics", {})) as {
          confirmed_meetings: number;
        }
      ).confirmed_meetings,
      0,
    );
  } finally {
    if (previous === undefined) delete process.env.BD_CALENDAR_ID;
    else process.env.BD_CALENDAR_ID = previous;
    if (previousActivation === undefined) delete process.env.BD_PRODUCTION_ENABLED;
    else process.env.BD_PRODUCTION_ENABLED = previousActivation;
    await pg.close();
  }
});
