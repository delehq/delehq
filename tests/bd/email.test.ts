import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtureStore } from "./store-fixture";
import { sendEmail } from "../../lib/bd/email";
import { processInbox } from "../../lib/bd/conversations";
import { DeferredError } from "../../lib/bd/config";
import type { Message } from "../../lib/bd/types";

test("mocked outbound transport preserves threading, opt-out and stable idempotency", async () => {
  const keys = [
    "BD_PRODUCTION_ENABLED", "BD_EMAIL_PROVIDER", "BD_FROM_EMAIL",
    "BD_UNSUBSCRIBE_SECRET", "NEXT_PUBLIC_SITE_URL", "RESEND_API_KEY",
  ];
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  Object.assign(process.env, {
    BD_PRODUCTION_ENABLED: "true", BD_EMAIL_PROVIDER: "resend",
    BD_FROM_EMAIL: "assistant@deledev.example",
    BD_UNSUBSCRIBE_SECRET: "synthetic-unsubscribe-secret-for-tests-only",
    NEXT_PUBLIC_SITE_URL: "https://deledev.example",
    RESEND_API_KEY: "synthetic-test-key",
  });
  const message = {
    id: "fixture-message", recipient: "cto@example.com", subject: "API project",
    body: "Which systems need to connect?", internet_message_id: "<fixture@deledev.example>",
    in_reply_to: "<previous@example.com>",
  } as Message;
  const attempts: RequestInit[] = [];
  const transport: typeof fetch = async (url, init) => {
    assert.equal(String(url), "https://api.resend.com/emails");
    attempts.push(init!);
    return Response.json({ id: "mock-provider-id" });
  };
  try {
    assert.deepEqual(await sendEmail(message, "DeleDev", transport), {
      provider: "resend", id: "mock-provider-id",
    });
    await sendEmail(message, "DeleDev", transport);
    assert.equal(new Headers(attempts[0].headers).get("Idempotency-Key"), "bd/fixture-message");
    assert.equal(new Headers(attempts[1].headers).get("Idempotency-Key"), "bd/fixture-message");
    const body = JSON.parse(String(attempts[0].body));
    assert.equal(body.headers["In-Reply-To"], message.in_reply_to);
    assert.equal(body.headers["Message-ID"], message.internet_message_id);
    assert.match(body.headers["List-Unsubscribe"], /api\/bd\/unsubscribe\?email=/);
    assert.equal(body.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
    await assert.rejects(sendEmail(message, "DeleDev", async () => new Response(null, {status: 503})), /reconciled/);
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});

test("delivery events wait for transport completion, deduplicate follow-ups and preserve suppression", async () => {
  const { db, pg } = await fixtureStore();
  try {
    const company = (await pg.query<{ id: string }>("insert into bd_companies(name,domain,website) values('Synthetic company','example.com','https://example.com') returning id")).rows[0].id;
    const contact = (await pg.query<{ id: string }>("insert into bd_contacts(company_id,role,email,source_url,evidence,lawful_basis,verified_at) values($1,'CTO','cto@example.com','https://example.com/team','CTO: cto@example.com','business_interest',now()) returning id", [company])).rows[0].id;
    const lead = (await pg.query<{ id: string }>("insert into bd_opportunities(company_id,contact_id,source_url,fingerprint,title,requirements) values($1,$2,'https://example.com/project','email-fixture','Synthetic API project','Build a backend API') returning id", [company, contact])).rows[0].id;
    const conversation = (await pg.query<{ id: string }>("insert into bd_conversations(opportunity_id,contact_id,subject) values($1,$2,'Synthetic API project') returning id", [lead, contact])).rows[0].id;
    const message = (await pg.query<{ id: string }>("insert into bd_messages(conversation_id,direction,kind,sender,recipient,subject,body,status,provider,provider_message_id,dedupe_key) values($1,'outbound','initial','assistant@deledev.example','cto@example.com','API project','Synthetic test only','sending','resend','provider-fixture','delivery-fixture') returning id", [conversation])).rows[0].id;
    const event = { type: "delivered" as const, provider: "resend" as const, provider_message_id: "provider-fixture", occurred_at: new Date().toISOString() };
    await assert.rejects(processInbox(db, event), DeferredError);
    assert.equal((await pg.query("select * from bd_followups")).rows.length, 0);
    await pg.query("update bd_messages set status='sent' where id=$1", [message]);
    await processInbox(db, event);
    await processInbox(db, event);
    assert.equal((await pg.query("select * from bd_followups")).rows.length, 1);
    assert.equal((await pg.query<{ status: string }>("select status from bd_messages where id=$1", [message])).rows[0].status, "delivered");
    await processInbox(db, { ...event, type: "bounce" });
    await processInbox(db, event);
    assert.equal((await pg.query<{ status: string }>("select status from bd_messages where id=$1", [message])).rows[0].status, "bounced");
    assert.equal((await pg.query<{ status: string }>("select status from bd_followups")).rows[0].status, "cancelled");
    assert.equal((await pg.query<{ paused: boolean }>("select paused from bd_conversations where id=$1", [conversation])).rows[0].paused, true);
    assert.equal((await pg.query("select * from bd_suppressions where email='cto@example.com'")).rows.length, 1);
  } finally {
    await pg.close();
  }
});
