import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
before(async () => {
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema public,auth to authenticated,service_role; grant execute on function auth.uid() to authenticated;",
  );
  await db.exec(
    await readFile("supabase/migrations/0011_business_development.sql", "utf8"),
  );
});
after(async () => {
  await db.close();
});
test("safe settings and seven real agent registrations", async () => {
  const { rows } = await db.query<{
    config: { mode: string; paused: boolean };
  }>("select config from bd_settings");
  assert.equal(rows[0].config.mode, "simulation");
  assert.equal(rows[0].config.paused, true);
  assert.equal((await db.query("select * from bd_agents")).rows.length, 7);
});
test("jobs are idempotent, pause-aware, leased and recoverable", async () => {
  const query =
    "select bd_enqueue('discovery','discover','{}','test-dedupe') as id";
  const first = (await db.query<{ id: string }>(query)).rows[0].id;
  assert.equal((await db.query<{ id: string }>(query)).rows[0].id, first);
  assert.equal(
    (await db.query("select * from bd_claim_task()")).rows.length,
    0,
  );
  await db.exec(
    "update bd_settings set config=jsonb_set(config,'{paused}','false')",
  );
  const claimed = (
    await db.query<{ lease_token: string; attempts: number }>(
      "select * from bd_claim_task()",
    )
  ).rows[0];
  assert.ok(claimed.lease_token);
  assert.equal(claimed.attempts, 1);
  assert.equal(
    (await db.query("select * from bd_claim_task()")).rows.length,
    0,
  );
  await db.exec("update bd_tasks set locked_until=now()-interval '1 second'");
  assert.equal(
    (await db.query<{ attempts: number }>("select * from bd_claim_task()"))
      .rows[0].attempts,
    2,
  );
});
test("private data and privileged RPCs reject ordinary authenticated users", async () => {
  await db.exec("set role authenticated");
  assert.equal((await db.query("select * from bd_settings")).rows.length, 0);
  await assert.rejects(
    db.query("select * from bd_claim_task()"),
    /permission denied/,
  );
  await assert.rejects(
    db.query(
      "insert into bd_members(user_id,role) values(gen_random_uuid(),'owner')",
    ),
    /permission denied/,
  );
  await db.exec("reset role");
});
test("AI budget reservations cannot exceed limits and require reviewed providers", async () => {
  await db.exec(
    "insert into bd_providers(id,enabled,model,terms_verified_at,pricing_verified_at,monthly_budget_usd) values('groq',true,'test-model',now(),now(),1)",
  );
  const task = (
    await db.query<{ id: string }>("select id from bd_tasks limit 1")
  ).rows[0].id;
  assert.equal(
    (
      await db.query<{ id: string | null }>(
        "select bd_reserve_ai('groq',$1,'classify',0.01,100) as id",
        [task],
      )
    ).rows[0].id,
    null,
  );
  assert.ok(
    (
      await db.query<{ id: string | null }>(
        "select bd_reserve_ai('groq',$1,'classify',0,100) as id",
        [task],
      )
    ).rows[0].id,
  );
});
const companyId = "00000000-0000-4000-8000-000000000001",
  contactId = "00000000-0000-4000-8000-000000000002",
  leadId = "00000000-0000-4000-8000-000000000003",
  conversationId = "00000000-0000-4000-8000-000000000004";
test("history ingestion atomically invalidates drafts and queues a contextual reply", async () => {
  await db.exec(`insert into bd_companies(id,name,domain,website,country,timezone) values('${companyId}','Fixture company','example.com','https://example.com','US','America/New_York');
 insert into bd_contacts(id,company_id,email,role,source_url,evidence,lawful_basis,verified_at) values('${contactId}','${companyId}','cto@example.com','CTO','https://example.com/team','CTO cto@example.com','business_interest',now());
 insert into bd_opportunities(id,company_id,contact_id,source_url,fingerprint,title,requirements,estimated_value_usd,score,qualified_at,status) values('${leadId}','${companyId}','${contactId}','https://example.com/project','fixture-fingerprint','Backend project','Build a software API',10000,90,now(),'contacted');
 insert into bd_conversations(id,opportunity_id,contact_id,subject) values('${conversationId}','${leadId}','${contactId}','Re: Backend project');
 insert into bd_messages(conversation_id,direction,kind,sender,recipient,subject,body,status,dedupe_key) values('${conversationId}','outbound','reply','info@deledev.com','cto@example.com','Re: Backend project','Stale draft','pending','old-draft');`);
  const event = {
    provider: "gmail",
    provider_message_id: "gmail-fixture-01",
    message_id: "<fixture-01@example.com>",
    from: "cto@example.com",
    to: "info@deledev.com",
    subject: "Re: Backend project",
    text: "Can we discuss our API integrations?",
    received_at: new Date().toISOString(),
    sender_authenticated: true,
    automated: false,
  };
  const query = "select bd_ingest_inbound($1,$2::jsonb,null) as id";
  assert.ok(
    (
      await db.query<{ id: string }>(query, [
        conversationId,
        JSON.stringify(event),
      ])
    ).rows[0].id,
  );
  assert.equal(
    (
      await db.query<{ id: string | null }>(query, [
        conversationId,
        JSON.stringify(event),
      ])
    ).rows[0].id,
    null,
  );
  assert.equal(
    (
      await db.query<{ context_version: number }>(
        "select context_version from bd_conversations where id=$1",
        [conversationId],
      )
    ).rows[0].context_version,
    1,
  );
  assert.equal(
    (
      await db.query<{ status: string }>(
        "select status from bd_messages where dedupe_key='old-draft'",
      )
    ).rows[0].status,
    "cancelled",
  );
  assert.equal(
    (await db.query("select * from bd_tasks where kind='reply'")).rows.length,
    1,
  );
});
test("human-only decisions pause and notify in the same database transaction", async () => {
  const event = {
    provider: "gmail",
    provider_message_id: "gmail-fixture-02",
    message_id: "<fixture-02@example.com>",
    from: "cto@example.com",
    to: "info@deledev.com",
    subject: "Pricing",
    text: "Please quote a price and sign the NDA",
    received_at: new Date().toISOString(),
    sender_authenticated: true,
    automated: false,
  };
  await db.query("select bd_ingest_inbound($1,$2::jsonb,'human')", [
    conversationId,
    JSON.stringify(event),
  ]);
  assert.equal(
    (
      await db.query<{ paused: boolean }>(
        "select paused from bd_conversations where id=$1",
        [conversationId],
      )
    ).rows[0].paused,
    true,
  );
  assert.equal(
    (
      await db.query(
        "select * from bd_notifications where category='human_input'",
      )
    ).rows.length,
    1,
  );
  assert.equal(
    (
      await db.query<{ status: string }>(
        "select status from bd_tasks where kind='reply'",
      )
    ).rows[0].status,
    "cancelled",
  );
});
test("unsubscribe survives retries, suppresses the contact and stops pending follow-ups", async () => {
  const anchor = (
    await db.query<{ id: string }>("select id from bd_messages limit 1")
  ).rows[0].id;
  await db.query(
    "insert into bd_followups(conversation_id,after_message_id,due_at) values($1,$2,now())",
    [conversationId, anchor],
  );
  await db.query("select bd_stop_conversation($1,'unsubscribe',true)", [
    conversationId,
  ]);
  assert.equal(
    (
      await db.query(
        "select * from bd_suppressions where email='cto@example.com'",
      )
    ).rows.length,
    1,
  );
  assert.equal(
    (await db.query<{ status: string }>("select status from bd_followups"))
      .rows[0].status,
    "cancelled",
  );
  assert.equal(
    (
      await db.query<{ status: string }>(
        "select status from bd_opportunities where id=$1",
        [leadId],
      )
    ).rows[0].status,
    "unsubscribed",
  );
});
test("simulation and duplicate attempts cannot acquire an outbound reservation", async () => {
  const result = await db.query<{ id: string }>(
    `insert into bd_messages(conversation_id,direction,kind,sender,recipient,subject,body,status,dedupe_key) values('${conversationId}','outbound','initial','info@deledev.com','cto@example.com','Hello','Fixture only','pending','send-fixture') returning id`,
  );
  const id = result.rows[0].id;
  assert.equal(
    (
      await db.query<{ result: string }>(
        "select bd_reserve_send($1) as result",
        [id],
      )
    ).rows[0].result,
    "inactive",
  );
  await db.query("update bd_messages set status='sending' where id=$1", [id]);
  assert.equal(
    (
      await db.query<{ result: string }>(
        "select bd_reserve_send($1) as result",
        [id],
      )
    ).rows[0].result,
    "not_pending",
  );
});
test("proposed or duplicate meetings cannot inflate the primary KPI", async () => {
  await db.query(
    "insert into bd_meetings(conversation_id,provider_event_id,starts_at,ends_at,timezone,attendee_email,qualification_snapshot) values($1,'event-fixture',now()+interval '1 day',now()+interval '1 day 30 minutes','UTC','cto@example.com','{\"qualified\":true}')",
    [conversationId],
  );
  assert.equal(
    (
      await db.query<{ result: { confirmed_meetings: number } }>(
        "select bd_metrics() as result",
      )
    ).rows[0].result.confirmed_meetings,
    0,
  );
  await db.exec(
    "update bd_meetings set status='confirmed',attendee_accepted=true",
  );
  assert.equal(
    (
      await db.query<{ result: { confirmed_meetings: number } }>(
        "select bd_metrics() as result",
      )
    ).rows[0].result.confirmed_meetings,
    1,
  );
  await db.query(
    "insert into bd_meetings(conversation_id,provider_event_id,starts_at,ends_at,timezone,attendee_email,status,attendee_accepted,qualification_snapshot) values($1,'event-fixture-duplicate',now()+interval '2 days',now()+interval '2 days 30 minutes','UTC','cto@example.com','confirmed',true,'{\"qualified\":true}')",
    [conversationId],
  );
  assert.equal(
    (
      await db.query<{ result: { confirmed_meetings: number } }>(
        "select bd_metrics() as result",
      )
    ).rows[0].result.confirmed_meetings,
    1,
  );
});
test("API rate-limit windows are persisted and fail closed at the configured cap", async () => {
  assert.equal(
    (
      await db.query<{ allowed: boolean }>(
        "select bd_rate_limit('fixture-rate',1) as allowed",
      )
    ).rows[0].allowed,
    true,
  );
  assert.equal(
    (
      await db.query<{ allowed: boolean }>(
        "select bd_rate_limit('fixture-rate',1) as allowed",
      )
    ).rows[0].allowed,
    false,
  );
});
test("emergency stop cancels communication and prevents new claims", async () => {
  await db.exec(
    "select bd_enqueue('outreach','send','{}','send-test'); select bd_emergency_stop('test')",
  );
  assert.equal(
    (
      await db.query<{ status: string }>(
        "select status from bd_tasks where dedupe_key='send-test'",
      )
    ).rows[0].status,
    "cancelled",
  );
  assert.equal(
    (await db.query("select * from bd_claim_task()")).rows.length,
    0,
  );
});
test("a stale settings or pause write cannot clear an emergency stop", async () => {
  const old = (
    await db.query<{ config: Record<string, unknown> }>(
      "select config from bd_settings",
    )
  ).rows[0].config;
  await db.exec("select bd_emergency_stop('fixture')");
  await db.query("select bd_save_settings($1::jsonb)", [
    JSON.stringify({
      ...old,
      minimum_deal_usd: 7000,
      emergency_stop: false,
      paused: false,
    }),
  ]);
  await db.exec("select bd_set_pause(false)");
  const current = (
    await db.query<{ config: Record<string, unknown> }>(
      "select config from bd_settings",
    )
  ).rows[0].config;
  assert.equal(current.emergency_stop, true);
  assert.equal(Number(current.minimum_deal_usd), 7000);
  assert.equal(
    (await db.query("select * from bd_claim_task()")).rows.length,
    0,
  );
  await db.exec("select bd_clear_emergency('fixture')");
  const reset = (
    await db.query<{ config: Record<string, unknown> }>(
      "select config from bd_settings",
    )
  ).rows[0].config;
  assert.equal(reset.emergency_stop, false);
  assert.equal(reset.paused, true);
});
test("rolling sending caps include reservations and owner notifications",async()=>{
 const cfg=(await db.query<{config:Record<string,unknown>}>("select config from bd_settings")).rows[0].config;
 await db.query("update bd_settings set config=$1::jsonb",[JSON.stringify({...cfg,mode:"production",paused:false,emergency_stop:false,domain_ready:true,provider_terms_verified:true,postal_address:"Synthetic postal address for tests",approved_countries:["US"],daily_email_limit:0,warmup_daily_limit:0})]);
 await db.query("update bd_conversations set paused=false where id=$1",[conversationId]);
 await db.query("update bd_opportunities set status='qualified' where id=$1",[leadId]);
 await db.exec("delete from bd_suppressions; update bd_messages set status='pending',kind='reply',context_version=(select context_version from bd_conversations limit 1) where dedupe_key='send-fixture'");
 const id=(await db.query<{id:string}>("select id from bd_messages where dedupe_key='send-fixture'")).rows[0].id;
 assert.equal((await db.query<{result:string}>("select bd_reserve_send($1) as result",[id])).rows[0].result,"daily_cap");
 const notice=(await db.query<{id:string}>("insert into bd_notifications(category,title,detail,dedupe_key) values('fixture','Fixture','Synthetic only','notification-cap') returning id")).rows[0].id;
 assert.equal((await db.query<{allowed:boolean}>("select bd_reserve_notification($1) as allowed",[notice])).rows[0].allowed,false);
 await db.query("update bd_settings set config=$1::jsonb",[JSON.stringify({...cfg,mode:"simulation",paused:true})]);
});
test("interrupted sends are quarantined even when their worker lease is exhausted",async()=>{
 await db.exec("update bd_settings set config=config||'{\"paused\":false,\"emergency_stop\":false}'::jsonb; update bd_tasks set status='succeeded' where status in ('pending','retry','running');");
 const message=(await db.query<{id:string}>("select id from bd_messages where dedupe_key='send-fixture'")).rows[0].id;
 await db.query("update bd_messages set status='sending',send_attempted_at=now()-interval '10 minutes' where id=$1",[message]);
 const task=(await db.query<{id:string}>("select bd_enqueue('outreach','send',$1::jsonb,'interrupted-send') as id",[JSON.stringify({message_id:message,conversation_id:conversationId})])).rows[0].id;
 await db.query("update bd_tasks set status='running',attempts=5,max_attempts=5,locked_until=now()-interval '1 minute',lease_token=gen_random_uuid() where id=$1",[task]);
 await db.query("select * from bd_claim_task()");
 assert.equal((await db.query<{status:string}>("select status from bd_messages where id=$1",[message])).rows[0].status,"unknown");
 assert.equal((await db.query<{paused:boolean}>("select paused from bd_conversations where id=$1",[conversationId])).rows[0].paused,true);
 assert.ok((await db.query("select * from bd_notifications where category='delivery_unknown'")).rows.length);
});
test("rollback removes only new subsystem objects and preserves unrelated data",async()=>{
 await db.exec("create table portfolio_rollback_fixture(id int primary key); insert into portfolio_rollback_fixture values(1)");
 await db.exec(await readFile("supabase/rollback/0011_business_development.sql","utf8"));
 assert.equal((await db.query("select * from portfolio_rollback_fixture")).rows.length,1);
 assert.equal((await db.query<{name:string|null}>("select to_regclass('public.bd_tasks') as name")).rows[0].name,null);
});
