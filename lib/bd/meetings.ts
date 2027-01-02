import { createHash } from "node:crypto";
import { z } from "zod";
import { googleRequest } from "./google";
import { checked, enqueue, notify, settings, type Store } from "./store";
import { conversationMemory, draftMessage, saveDraft } from "./conversations";
import { productionEnabled, fromAddress } from "./email";
import { DeferredError, PermanentError } from "./config";
import { qualifyLead } from "./discovery";
import type { Task, Meeting } from "./types";

const EventSchema = z.object({
  id: z.string(),
  status: z.string().optional(),
  htmlLink: z.string().optional(),
  start: z
    .object({
      dateTime: z.string().optional(),
      timeZone: z.string().optional(),
    })
    .optional(),
  end: z.object({ dateTime: z.string().optional() }).optional(),
  attendees: z
    .array(
      z.object({ email: z.string(), responseStatus: z.string().optional() }),
    )
    .optional(),
});
export function qualifiedMeeting(
  meeting: Pick<
    Meeting,
    | "status"
    | "attendee_accepted"
    | "starts_at"
    | "ends_at"
    | "qualification_snapshot"
  >,
) {
  const snapshot = meeting.qualification_snapshot as {
    qualified?: boolean;
  } | null;
  return (
    meeting.status === "confirmed" &&
    meeting.attendee_accepted &&
    snapshot?.qualified === true &&
    Number.isFinite(Date.parse(meeting.starts_at)) &&
    Date.parse(meeting.ends_at) > Date.parse(meeting.starts_at)
  );
}
function eventId(conversationId: string, start: string) {
  return createHash("sha256")
    .update(`bd:${conversationId}:${start}`)
    .digest("hex");
}
export function slotExplicitlySelected(body: string, start: string) {
  const first = body.split(/\n(?:On .+wrote:|>)/)[0].trim();
  const candidates = new Set([start]);
  const parsed = Date.parse(start);
  if (Number.isFinite(parsed)) candidates.add(new Date(parsed).toISOString());
  return [...candidates].some((candidate) =>
    new RegExp(
      `^(?:yes|confirm|book)\\s+${candidate.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[.!]?$`,
      "i",
    ).test(first),
  );
}
export async function coordinateMeeting(
  db: Store,
  task: Task,
  id: string,
  calendarRequest: typeof googleRequest = googleRequest,
) {
  const memory = await conversationMemory(db, id);
  const cfg = await settings(db);
  if (
    memory.conversation.paused ||
    ["meeting_booked", "lost", "closed", "unsubscribed"].includes(
      memory.lead.status,
    ) ||
    !memory.lead.qualified_at ||
    !qualifyLead(memory.lead, memory.company, memory.contact, cfg).qualified ||
    !memory.contact?.role ||
    memory.lead.estimated_value_usd === null ||
    memory.lead.estimated_value_usd < cfg.minimum_deal_usd
  )
    return { skipped: "Conversation paused or not commercially qualified" };
  if (cfg.mode !== "production" || !productionEnabled())
    return draftMessage(
      db,
      task,
      memory.conversation,
      "reply",
      "Simulation only: ask which dates and timezone suit a short technical discovery meeting. Never claim a meeting is booked.",
    );
  if (
    !cfg.domain_ready ||
    !cfg.provider_terms_verified ||
    cfg.postal_address.length < 10
  )
    throw new DeferredError(
      "Calendar invitations await sender readiness",
      3600000,
    );
  const calendar = process.env.BD_CALENDAR_ID;
  if (!calendar)
    throw new DeferredError(
      "Calendar is not configured; meeting request is recorded and owner notified",
      3600000,
    );
  const latest = [...memory.messages]
    .reverse()
    .find((m) => m.direction === "inbound");
  const proposals = checked(
    await db
      .from("bd_meetings")
      .select()
      .eq("conversation_id", id)
      .eq("status", "proposed"),
  );
  // Exact ISO selection of a previously offered slot is an explicit consent protocol.
  // Ambiguous natural-language availability is handed back for clarification, never guessed.
  const selected = proposals.find(
    (p) => latest && slotExplicitlySelected(latest.body, p.starts_at),
  );
  if (selected) {
    const suppressed = checked(
      await db
        .from("bd_suppressions")
        .select("email")
        .eq("email", memory.contact.email)
        .maybeSingle(),
    );
    const current = await settings(db);
    if (
      suppressed ||
      current.paused ||
      current.emergency_stop ||
      !current.approved_countries.includes(memory.company.country ?? "")
    )
      return { skipped: "Meeting action is not currently authorized" };
    const busy = z
      .object({
        calendars: z.record(
          z.string(),
          z.object({
            busy: z
              .array(z.object({ start: z.string(), end: z.string() }))
              .optional(),
            errors: z.array(z.unknown()).optional(),
          }),
        ),
      })
      .parse(
        await calendarRequest("calendar/v3/freeBusy", {
          method: "POST",
          body: JSON.stringify({
            timeMin: selected.starts_at,
            timeMax: selected.ends_at,
            items: [{ id: calendar }],
          }),
        }),
      );
    if (
      !busy.calendars[calendar] ||
      Object.values(busy.calendars).some(
        (c) => c.errors?.length || c.busy?.length,
      )
    )
      throw new DeferredError(
        "Selected calendar slot is no longer available",
        3600000,
      );
    const key = `calendar-invitation:${selected.provider_event_id}`;
    checked(
      await db.from("bd_messages").upsert(
        {
          conversation_id: id,
          direction: "outbound",
          kind: "meeting_invitation",
          sender: fromAddress(),
          recipient: memory.contact.email,
          subject: `DeleDev discovery: ${memory.company.name}`.slice(0, 180),
          body: `Calendar invitation for ${selected.starts_at}; awaiting attendee acceptance.`,
          status: "pending",
          dedupe_key: key,
          context_version: memory.conversation.context_version,
          provider: "google_calendar",
          provider_message_id: selected.provider_event_id,
        },
        { onConflict: "dedupe_key", ignoreDuplicates: true },
      ),
    );
    const invitation = checked(
      await db.from("bd_messages").select().eq("dedupe_key", key).single(),
    );
    if (invitation.status === "sent")
      return { invitation_created: true, confirmed: false };
    if (invitation.status !== "pending")
      throw new PermanentError(
        "Calendar invitation outcome needs provider reconciliation",
      );
    const reservation = checked(
      await db.rpc("bd_reserve_send", { p_message: invitation.id }),
    );
    if (reservation !== "reserved")
      throw new DeferredError(
        `Calendar invitation deferred: ${reservation}`,
        3600000,
      );
    let event;
    try {
      try {
        event = EventSchema.parse(
          await calendarRequest(
            `calendar/v3/calendars/${encodeURIComponent(calendar)}/events?sendUpdates=all`,
            {
              method: "POST",
              body: JSON.stringify({
                id: selected.provider_event_id,
                summary: `DeleDev discovery — ${memory.company.name}`,
                description: `Opportunity: ${memory.lead.source_url}\n${memory.lead.requirements}`,
                start: {
                  dateTime: selected.starts_at,
                  timeZone: selected.timezone,
                },
                end: {
                  dateTime: selected.ends_at,
                  timeZone: selected.timezone,
                },
                attendees: [{ email: memory.contact.email }],
                extendedProperties: { private: { deledevConversation: id } },
              }),
            },
          ),
        );
      } catch (error) {
        if ((error as { status?: number }).status !== 409) throw error;
        event = EventSchema.parse(
          await calendarRequest(
            `calendar/v3/calendars/${encodeURIComponent(calendar)}/events/${selected.provider_event_id}`,
          ),
        );
      }
      checked(
        await db
          .from("bd_messages")
          .update({ status: "sent", sent_at: new Date().toISOString() })
          .eq("id", invitation.id),
      );
    } catch {
      checked(
        await db
          .from("bd_messages")
          .update({ status: "unknown" })
          .eq("id", invitation.id),
      );
      checked(
        await db.rpc("bd_stop_conversation", {
          p_conversation: id,
          p_reason: "Calendar invitation outcome needs reconciliation",
        }),
      );
      await notify(
        db,
        "human_input",
        "Check a calendar invitation",
        `Event ${selected.provider_event_id} may have been created; verify in Google Calendar before resuming.`,
        `calendar-unknown:${selected.provider_event_id}`,
        id,
      );
      return { quarantined: true };
    }
    checked(
      await db
        .from("bd_meetings")
        .update({ event_url: event.htmlLink ?? null })
        .eq("id", selected.id),
    );
    await enqueue(
      db,
      "calendar_sync",
      {},
      `calendar-sync-after:${selected.id}`,
    );
    return { invitation_created: true, confirmed: false };
  }
  const start = new Date(Date.now() + 86400000),
    end = new Date(Date.now() + 8 * 86400000);
  const busy = z
    .object({
      calendars: z.record(
        z.string(),
        z.object({
          busy: z
            .array(z.object({ start: z.string(), end: z.string() }))
            .optional(),
          errors: z.array(z.unknown()).optional(),
        }),
      ),
    })
    .parse(
      await calendarRequest("calendar/v3/freeBusy", {
        method: "POST",
        body: JSON.stringify({
          timeMin: start.toISOString(),
          timeMax: end.toISOString(),
          items: [{ id: calendar }],
        }),
      }),
    );
  if (!busy.calendars[calendar] || busy.calendars[calendar].errors?.length)
    throw new DeferredError(
      "Calendar availability could not be verified",
      3600000,
    );
  const intervals = busy.calendars[calendar].busy ?? [];
  const slots: { start: string; end: string }[] = [];
  for (
    let t = Math.ceil(start.getTime() / 1800000) * 1800000;
    t < end.getTime() && slots.length < 3;
    t += 1800000
  ) {
    const d = new Date(t);
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: cfg.owner_timezone,
      weekday: "short",
      hour: "numeric",
      hourCycle: "h23",
    }).formatToParts(d);
    const hour = Number(parts.find((p) => p.type === "hour")?.value),
      day = parts.find((p) => p.type === "weekday")?.value;
    if (
      day === "Sat" ||
      day === "Sun" ||
      hour < cfg.sending_start_hour ||
      hour >= cfg.sending_end_hour
    )
      continue;
    if (
      intervals.some(
        (b) => Date.parse(b.start) < t + 1800000 && Date.parse(b.end) > t,
      )
    )
      continue;
    if (
      slots.some((s) => s.start.slice(0, 10) === d.toISOString().slice(0, 10))
    )
      continue;
    slots.push({
      start: d.toISOString(),
      end: new Date(t + 1800000).toISOString(),
    });
  }
  if (!slots.length)
    throw new DeferredError(
      "No available discovery meeting slots in the next week",
      3600000,
    );
  for (const slot of slots)
    checked(
      await db.from("bd_meetings").upsert(
        {
          conversation_id: id,
          provider_event_id: eventId(id, slot.start),
          status: "proposed",
          starts_at: slot.start,
          ends_at: slot.end,
          timezone: cfg.owner_timezone,
          attendee_email: memory.contact.email,
        },
        { onConflict: "provider_event_id", ignoreDuplicates: true },
      ),
    );
  return saveDraft(
    db,
    task,
    memory.conversation,
    "reply",
    memory.conversation.subject,
    `Thanks for your interest in discussing ${memory.lead.title}. These 30-minute discovery slots are currently available (UTC):\n\n${slots.map((s) => s.start).join("\n")}\n\nPlease reply with “yes” followed by your chosen exact UTC time, for example: yes ${slots[0].start}\n\nI’ll recheck availability and send a calendar invitation. The meeting will be confirmed once you accept that invitation.`,
  );
}
export async function syncCalendar(
  db: Store,
  calendarRequest: typeof googleRequest = googleRequest,
) {
  const calendar = process.env.BD_CALENDAR_ID;
  if (!calendar) return { skipped: "Calendar not configured" };
  const rows = checked(
    await db
      .from("bd_meetings")
      .select()
      .in("status", ["proposed", "confirmed"])
      .gte("starts_at", new Date(Date.now() - 30 * 86400000).toISOString())
      .limit(100),
  );
  for (const row of rows) {
    let event;
    try {
      event = EventSchema.parse(
        await calendarRequest(
          `calendar/v3/calendars/${encodeURIComponent(calendar)}/events/${row.provider_event_id}`,
        ),
      );
    } catch (error) {
      if ((error as { status?: number }).status === 404) continue;
      throw error;
    }
    const memory = await conversationMemory(db, row.conversation_id);
    const cfg = await settings(db);
    const accepted =
      event.attendees?.some(
        (a) =>
          a.email.toLowerCase() === row.attendee_email &&
          a.responseStatus === "accepted",
      ) ?? false;
    const qualified = Boolean(
      memory.lead.qualified_at &&
      qualifyLead(memory.lead, memory.company, memory.contact, cfg).qualified &&
      !["unsubscribed", "lost", "disqualified"].includes(memory.lead.status) &&
      memory.contact?.role &&
      memory.lead.score !== null &&
      memory.lead.score >= cfg.qualification_threshold &&
      memory.lead.estimated_value_usd !== null &&
      memory.lead.estimated_value_usd >= cfg.minimum_deal_usd,
    );
    const actualTime = Boolean(
      event.start?.dateTime &&
      event.end?.dateTime &&
      Number.isFinite(Date.parse(event.start.dateTime)) &&
      Date.parse(event.end.dateTime) > Date.parse(event.start.dateTime),
    );
    const status =
      event.status === "cancelled"
        ? "cancelled"
        : event.status === "confirmed" && accepted && qualified && actualTime
          ? "confirmed"
          : "proposed";
    const briefing = {
      company: memory.company,
      contact: memory.contact,
      opportunity: memory.lead,
      research: memory.research,
      conversation_summary: memory.messages.map((m) => ({
        direction: m.direction,
        subject: m.subject,
        body: m.body,
        sent_at: m.sent_at || m.created_at,
      })),
      recommended_service:
        (memory.research?.report as { recommended_service?: string } | null)
          ?.recommended_service ?? null,
      technical_challenges:
        (memory.research?.report as { challenges?: string[] } | null)
          ?.challenges ?? [],
      discovery_questions: [
        "What outcome would make this project successful?",
        "Who will approve the scope and budget?",
        "Which systems and constraints must we integrate with?",
        "What timeline and technical risks should we plan for?",
      ],
      agenda: [
        "Business goals and current workflow",
        "Technical requirements and integrations",
        "Budget ownership, timeline and next steps",
      ],
    };
    checked(
      await db
        .from("bd_meetings")
        .update({
          status,
          attendee_accepted: accepted,
          starts_at: event.start?.dateTime ?? row.starts_at,
          ends_at: event.end?.dateTime ?? row.ends_at,
          qualification_snapshot: {
            qualified,
            score: memory.lead.score,
            estimated_value_usd: memory.lead.estimated_value_usd,
            checked_at: new Date().toISOString(),
          },
          briefing,
          event_url: event.htmlLink ?? row.event_url,
        })
        .eq("id", row.id),
    );
    if (status === "confirmed") {
      checked(
        await db
          .from("bd_opportunities")
          .update({ status: "meeting_booked" })
          .eq("id", memory.lead.id),
      );
      checked(
        await db
          .from("bd_followups")
          .update({ status: "cancelled", reason: "Meeting confirmed" })
          .eq("conversation_id", row.conversation_id)
          .in("status", ["pending", "scheduled"]),
      );
      await notify(
        db,
        "meeting_confirmed",
        `Confirmed: ${memory.company.name}`,
        `${event.start?.dateTime ?? row.starts_at} (${row.timezone}). ${memory.lead.title}. Open Meeting Centre for the briefing.`,
        `confirmed:${row.provider_event_id}`,
        row.conversation_id,
      );
    } else if (row.status === "confirmed")
      await notify(
        db,
        "meeting_changed",
        `Meeting changed: ${memory.company.name}`,
        "A previously confirmed meeting was cancelled or is awaiting acceptance. The KPI has been updated.",
        `meeting-changed:${row.provider_event_id}:${status}`,
        row.conversation_id,
      );
  }
  return { checked: rows.length };
}
