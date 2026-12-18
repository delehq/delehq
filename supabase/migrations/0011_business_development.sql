-- Additive, single-business DeleDev subsystem. Existing tables/policies are untouched.
begin;

create table public.bd_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','operator','viewer')),
  created_at timestamptz not null default now()
);
create function public.bd_has_role(roles text[]) returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$ select exists(select 1 from bd_members where user_id = auth.uid() and role = any(roles)); $$;

create table public.bd_settings (
  id boolean primary key default true check(id),
  config jsonb not null default '{"mode":"simulation","paused":true,"emergency_stop":false,"minimum_deal_usd":5000,"qualification_threshold":70,"daily_email_limit":100,"warmup_daily_limit":10,"domain_daily_limit":3,"minimum_contact_gap_hours":48,"max_followups":3,"followup_days":[3,7,14],"sending_start_hour":9,"sending_end_hour":17,"owner_timezone":"Africa/Lagos","target_countries":["GLOBAL"],"target_industries":[],"services":["Backend engineering and API development","Custom web application development","AI integrations and business automation","Mobile application development","Software architecture and modernization","Cloud infrastructure and DevOps"],"discovery_interval_minutes":360,"monthly_ai_budget_usd":0,"daily_ai_request_limit":100,"approved_countries":[],"sender_identity":"DeleDev","postal_address":"","domain_ready":false,"provider_terms_verified":false,"retention_days":365}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into bd_settings default values;
create table public.bd_agents (
  id text primary key,
  label text not null,
  enabled boolean not null default true,
  permissions text[] not null default '{}'
);
insert into bd_agents(id,label,permissions) values
 ('discovery','Opportunity discovery',array['source:read','opportunity:create']),
 ('research','Company research',array['evidence:read','research:write']),
 ('qualification','Lead qualification',array['lead:score']),
 ('outreach','Personalized outreach',array['message:draft','message:send']),
 ('conversation','Conversation intelligence',array['inbox:read','message:draft','handoff:create']),
 ('followup','Follow-up intelligence',array['conversation:read','message:draft']),
 ('meeting','Meeting conversion',array['calendar:read','calendar:write','notification:create']);

create table public.bd_sources (
 id uuid primary key default gen_random_uuid(), name text not null,
 url text not null unique check(url like 'https://%'),
 enabled boolean not null default false, terms_verified_at timestamptz,
 interval_minutes int not null default 360 check(interval_minutes >= 15),
 last_polled_at timestamptz, last_error text, created_at timestamptz not null default now()
);
create table public.bd_companies (
 id uuid primary key default gen_random_uuid(), name text not null,
 domain text not null unique, website text not null, industry text,
 country text, timezone text, description text, created_at timestamptz not null default now()
);
create table public.bd_contacts (
 id uuid primary key default gen_random_uuid(), company_id uuid not null references bd_companies(id),
 name text, role text, email text not null unique check(email = lower(email)),
 source_url text not null, evidence text not null,
 lawful_basis text not null check(lawful_basis in ('consent','business_interest','inquiry')),
 verified_at timestamptz not null, created_at timestamptz not null default now()
);
create table public.bd_opportunities (
 id uuid primary key default gen_random_uuid(), company_id uuid not null references bd_companies(id),
 contact_id uuid references bd_contacts(id), source_id uuid references bd_sources(id),
 source_url text not null unique, fingerprint text not null unique,
 title text not null, requirements text not null, evidence jsonb not null default '[]',
 estimated_value_usd numeric check(estimated_value_usd >= 0), expires_at timestamptz,
 status text not null default 'new' check(status in ('new','researching','qualified','disqualified','ready_for_outreach','contacted','responded','negotiating','meeting_requested','meeting_booked','closed','lost','unsubscribed')),
 score int check(score between 0 and 100), score_breakdown jsonb, qualification_reason text,
 qualified_at timestamptz, discovered_at timestamptz not null default now(),
 last_interaction_at timestamptz, next_action_at timestamptz
);
create table public.bd_research (
 id uuid primary key default gen_random_uuid(), opportunity_id uuid not null references bd_opportunities(id) on delete cascade,
 report jsonb not null, sources jsonb not null, researched_at timestamptz not null default now()
);
create table public.bd_conversations (
 id uuid primary key default gen_random_uuid(), opportunity_id uuid not null unique references bd_opportunities(id),
 contact_id uuid not null references bd_contacts(id), subject text not null,
 paused boolean not null default false, handoff_reason text, intent text, sentiment text,
 context_version int not null default 0, last_inbound_at timestamptz,
 last_outbound_at timestamptz, followup_count int not null default 0,
 created_at timestamptz not null default now()
);
create table public.bd_messages (
 id uuid primary key default gen_random_uuid(), conversation_id uuid not null references bd_conversations(id),
 direction text not null check(direction in ('inbound','outbound')), kind text not null,
 sender text not null, recipient text not null, subject text not null, body text not null,
 status text not null check(status in ('received','draft','pending','simulated','sending','sent','delivered','bounced','unknown','cancelled')),
 provider text, provider_message_id text, internet_message_id text unique,
 in_reply_to text, dedupe_key text not null unique, context_version int not null default 0,
 send_attempted_at timestamptz, sent_at timestamptz, delivered_at timestamptz,
 created_at timestamptz not null default now()
);
create unique index bd_provider_message_unique on bd_messages(provider,provider_message_id) where provider_message_id is not null;
create index bd_messages_history on bd_messages(conversation_id,created_at);
create index bd_messages_sending on bd_messages(send_attempted_at) where direction='outbound';
create table public.bd_followups (
 id uuid primary key default gen_random_uuid(), conversation_id uuid not null references bd_conversations(id),
 after_message_id uuid not null unique references bd_messages(id), due_at timestamptz not null,
 status text not null default 'pending' check(status in ('pending','scheduled','cancelled','done')),
 reason text, created_at timestamptz not null default now()
);
create table public.bd_meetings (
 id uuid primary key default gen_random_uuid(), conversation_id uuid not null references bd_conversations(id),
 provider_event_id text not null unique, status text not null default 'proposed' check(status in ('proposed','confirmed','cancelled')),
 starts_at timestamptz not null, ends_at timestamptz not null, timezone text not null,
 attendee_email text not null, attendee_accepted boolean not null default false,
 qualification_snapshot jsonb, briefing jsonb not null default '{}', event_url text,
 created_at timestamptz not null default now(), check(ends_at > starts_at)
);
create table public.bd_providers (
 id text primary key check(id in ('groq','openrouter','nvidia','moonshot','openai')),
 enabled boolean not null default false, model text not null,
 tasks text[] not null default array['research','classify','outreach','reply','followup','briefing'],
 priority int not null default 10, daily_request_limit int not null default 20 check(daily_request_limit > 0),
 monthly_budget_usd numeric not null default 0 check(monthly_budget_usd >= 0),
 input_usd_per_million numeric not null default 0 check(input_usd_per_million >= 0),
 output_usd_per_million numeric not null default 0 check(output_usd_per_million >= 0),
 max_output_tokens int not null default 1500 check(max_output_tokens between 100 and 8192),
 terms_verified_at timestamptz, pricing_verified_at timestamptz,
 production_allowed boolean not null default false, cooldown_until timestamptz, last_error text,
 check(id <> 'nvidia' or production_allowed = false)
);
-- No provider/model is automatically enabled. Operator supplies a current model and reviewed rates.
create table public.bd_ai_usage (
 id uuid primary key default gen_random_uuid(), provider_id text not null references bd_providers(id),
 task_id uuid, task_type text not null, model text not null,
 status text not null default 'reserved' check(status in ('reserved','succeeded','failed','unknown')),
 input_tokens int not null default 0, output_tokens int not null default 0,
 reserved_usd numeric not null default 0, cost_usd numeric not null default 0,
 duration_ms int, error_code text, created_at timestamptz not null default now()
);
create index bd_ai_usage_budget on bd_ai_usage(created_at,provider_id);
create table public.bd_tasks (
 id uuid primary key default gen_random_uuid(), agent_id text not null references bd_agents(id),
 kind text not null check(kind in ('discover','research','qualify','outreach','send','inbox','reply','followup','meeting','calendar_sync','inbox_poll','notify')),
 payload jsonb not null default '{}', dedupe_key text not null unique,
 status text not null default 'pending' check(status in ('pending','running','retry','succeeded','dead','cancelled','paused')),
 priority int not null default 0, attempts int not null default 0, max_attempts int not null default 5,
 run_after timestamptz not null default now(), locked_until timestamptz, lease_token uuid,
 last_error text, result jsonb, created_at timestamptz not null default now(), completed_at timestamptz
);
create index bd_tasks_claim on bd_tasks(status,run_after,priority desc);
create table public.bd_executions (
 id uuid primary key default gen_random_uuid(), task_id uuid not null references bd_tasks(id),
 lease_token uuid not null, status text not null, detail text, duration_ms int,
 created_at timestamptz not null default now()
);
create table public.bd_workers (
 id text primary key, heartbeat_at timestamptz not null default now(), version text not null
);
create table public.bd_suppressions (
 email text primary key, reason text not null, created_at timestamptz not null default now()
);
create table public.bd_notifications (
 id uuid primary key default gen_random_uuid(), conversation_id uuid references bd_conversations(id),
 category text not null, title text not null, detail text not null,
 dedupe_key text not null unique, read_at timestamptz, emailed_at timestamptz,
 created_at timestamptz not null default now()
);
create table public.bd_audit (
 id uuid primary key default gen_random_uuid(), actor text not null, action text not null,
 entity_id text, detail jsonb not null default '{}', created_at timestamptz not null default now()
);
create table public.bd_rate_limits (
 key text primary key, window_started_at timestamptz not null default now(), requests int not null default 1
);
create index bd_opportunities_pipeline on bd_opportunities(status,discovered_at desc);
create index bd_followups_due on bd_followups(status,due_at);
create index bd_meetings_kpi on bd_meetings(status,starts_at);
create index bd_executions_task on bd_executions(task_id,created_at);

create function public.bd_update_next_action() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
declare lead_id uuid; conv_id uuid;
begin
 if new.payload->>'opportunity_id' is not null then lead_id=(new.payload->>'opportunity_id')::uuid;
 elsif new.payload->>'conversation_id' is not null then
  conv_id=(new.payload->>'conversation_id')::uuid;
  select opportunity_id into lead_id from bd_conversations where id=conv_id;
 end if;
 if lead_id is not null then
  select id into conv_id from bd_conversations where opportunity_id=lead_id;
  update bd_opportunities set next_action_at=(select min(due) from (
   select run_after as due from bd_tasks where status in ('pending','retry','running') and (payload->>'opportunity_id'=lead_id::text or payload->>'conversation_id'=conv_id::text)
   union all select due_at from bd_followups where conversation_id=conv_id and status in ('pending','scheduled')
  ) upcoming) where id=lead_id;
 end if;
 return new;
end $$;
create trigger bd_tasks_next_action after insert or update of status,run_after on bd_tasks for each row execute function bd_update_next_action();

-- RLS: even existing authenticated portfolio administrators need explicit BD membership.
do $$ declare t text; begin
 foreach t in array array['bd_members','bd_settings','bd_agents','bd_sources','bd_companies','bd_contacts','bd_opportunities','bd_research','bd_conversations','bd_messages','bd_followups','bd_meetings','bd_providers','bd_ai_usage','bd_tasks','bd_executions','bd_workers','bd_suppressions','bd_notifications','bd_audit','bd_rate_limits'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('create policy bd_member_read on public.%I for select to authenticated using (public.bd_has_role(array[''owner'',''operator'',''viewer'']))',t);
 execute format('grant select on public.%I to authenticated',t);
 execute format('grant all on public.%I to service_role',t);
 end loop;
end $$;

create function public.bd_enqueue(p_agent text,p_kind text,p_payload jsonb,p_dedupe text,p_run_after timestamptz default now(),p_priority int default 0)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare task_id uuid;
begin
 insert into bd_tasks(agent_id,kind,payload,dedupe_key,run_after,priority) values(p_agent,p_kind,p_payload,p_dedupe,p_run_after,p_priority)
 on conflict(dedupe_key) do nothing returning id into task_id;
 if task_id is null then select id into task_id from bd_tasks where dedupe_key=p_dedupe; end if;
 return task_id;
end $$;

create function public.bd_claim_task() returns setof bd_tasks
language plpgsql security definer set search_path=public,pg_temp as $$
declare expired bd_tasks; uncertain bd_messages; notification_uuid uuid;
begin
 -- Serialize only the short claim transaction, not agent execution. This makes
 -- the per-entity running check safe across simultaneous worker transactions.
 perform pg_advisory_xact_lock(180012012);
 for expired in select * from bd_tasks where status='running' and locked_until<now() for update skip locked loop
  update bd_tasks set status=case when attempts>=max_attempts then 'dead' else 'retry' end,
    last_error='Worker lease expired; task recovered',locked_until=null,lease_token=null where id=expired.id;
  insert into bd_executions(task_id,lease_token,status,detail) values(expired.id,expired.lease_token,'lease_expired','Worker lease expired; recovery applied');
  if expired.attempts>=expired.max_attempts then
   insert into bd_notifications(category,title,detail,dedupe_key) values('agent_failure','Worker recovery exhausted: '||expired.kind,'Inspect the dead task '||expired.id,'dead:'||expired.id)
   on conflict(dedupe_key) do nothing returning id into notification_uuid;
   if notification_uuid is not null then perform bd_enqueue('conversation','notify',jsonb_build_object('notification_id',notification_uuid),'notify:'||notification_uuid,now(),20); end if;
  end if;
 end loop;
 for uncertain in select * from bd_messages where status='sending' and send_attempted_at<now()-interval '5 minutes' for update skip locked loop
  update bd_messages set status='unknown' where id=uncertain.id;
  perform bd_stop_conversation(uncertain.conversation_id,'Worker interrupted during outbound activity; provider reconciliation required',false);
  insert into bd_notifications(conversation_id,category,title,detail,dedupe_key) values(uncertain.conversation_id,'delivery_unknown','Reconcile interrupted outbound activity','Message '||uncertain.id||' may have reached the provider. Automatic resend is blocked.','unknown:'||uncertain.id)
  on conflict(dedupe_key) do nothing returning id into notification_uuid;
  if notification_uuid is not null then perform bd_enqueue('conversation','notify',jsonb_build_object('notification_id',notification_uuid),'notify:'||notification_uuid,now(),20); end if;
 end loop;
 return query
 with candidate as (
  select t.id from bd_tasks t join bd_agents a on a.id=t.agent_id cross join bd_settings s
  where t.status in ('pending','retry') and t.run_after<=now() and a.enabled
    and not (s.config->>'paused')::boolean and not (s.config->>'emergency_stop')::boolean
    and not exists (select 1 from bd_tasks running where running.status='running' and running.locked_until>now() and running.id<>t.id and (
      (t.payload->>'conversation_id' is not null and running.payload->>'conversation_id'=t.payload->>'conversation_id') or
      (t.payload->>'opportunity_id' is not null and running.payload->>'opportunity_id'=t.payload->>'opportunity_id') or
      (t.payload->>'source_id' is not null and running.payload->>'source_id'=t.payload->>'source_id')))
  order by t.priority desc,t.run_after,t.created_at for update of t skip locked limit 1
 ) update bd_tasks t set status='running',attempts=t.attempts+1,
   locked_until=now()+interval '5 minutes',lease_token=gen_random_uuid()
   from candidate c where t.id=c.id returning t.*;
end $$;

create function public.bd_reserve_ai(p_provider text,p_task uuid,p_type text,p_estimate numeric,p_input_tokens int)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare cfg jsonb; pr bd_providers; usage_id uuid; total_cost numeric; provider_cost numeric;
begin
 select config into cfg from bd_settings where id for update;
 select * into pr from bd_providers where id=p_provider for update;
 if pr.id is null or not pr.enabled or pr.terms_verified_at is null or pr.pricing_verified_at is null
 or pr.pricing_verified_at < now()-interval '30 days' or pr.cooldown_until>now()
 or ((cfg->>'mode')='production' and not pr.production_allowed)
 or (cfg->>'paused')::boolean or (cfg->>'emergency_stop')::boolean then return null; end if;
 if (select count(*) from bd_ai_usage where created_at>=date_trunc('day',now())) >= (cfg->>'daily_ai_request_limit')::int
 or (select count(*) from bd_ai_usage where provider_id=p_provider and created_at>=date_trunc('day',now()))>=pr.daily_request_limit then return null; end if;
 select coalesce(sum(greatest(cost_usd,reserved_usd)),0) into total_cost from bd_ai_usage where created_at>=date_trunc('month',now());
 select coalesce(sum(greatest(cost_usd,reserved_usd)),0) into provider_cost from bd_ai_usage where provider_id=p_provider and created_at>=date_trunc('month',now());
 if p_estimate<0 or total_cost+p_estimate>(cfg->>'monthly_ai_budget_usd')::numeric or provider_cost+p_estimate>pr.monthly_budget_usd then return null; end if;
 insert into bd_ai_usage(provider_id,task_id,task_type,model,reserved_usd,input_tokens)
 values(p_provider,p_task,p_type,pr.model,p_estimate,p_input_tokens) returning id into usage_id;
 return usage_id;
end $$;

create function public.bd_reserve_send(p_message uuid) returns text
language plpgsql security definer set search_path=public,pg_temp as $$
declare cfg jsonb; msg bd_messages; conv bd_conversations; lead bd_opportunities; contact bd_contacts; company bd_companies;
begin
 select config into cfg from bd_settings where id for update;
 select * into msg from bd_messages where id=p_message for update;
 if msg.id is null or msg.direction<>'outbound' or msg.status<>'pending' then return 'not_pending'; end if;
 select * into conv from bd_conversations where id=msg.conversation_id for update;
 select * into lead from bd_opportunities where id=conv.opportunity_id;
 select * into contact from bd_contacts where id=conv.contact_id;
 select * into company from bd_companies where id=lead.company_id;
 if (cfg->>'mode')<>'production' or (cfg->>'paused')::boolean or (cfg->>'emergency_stop')::boolean then return 'inactive'; end if;
 if not exists(select 1 from bd_agents where id='outreach' and enabled) then return 'inactive'; end if;
 if not (cfg->>'domain_ready')::boolean or not (cfg->>'provider_terms_verified')::boolean or length(cfg->>'postal_address')<10 then return 'sender_not_ready'; end if;
 if conv.paused or conv.context_version<>msg.context_version then return 'conversation_changed'; end if;
 if exists(select 1 from bd_suppressions where email=contact.email)
 or lead.status in ('lost','closed','unsubscribed','disqualified','meeting_booked') then return 'suppressed'; end if;
 if lead.qualified_at is null or lead.score<(cfg->>'qualification_threshold')::int or lead.estimated_value_usd is null
 or lead.estimated_value_usd<(cfg->>'minimum_deal_usd')::numeric or lead.expires_at<=now() then return 'unqualified'; end if;
 if company.country is null or not (cfg->'approved_countries' ? company.country) then return 'country_not_approved'; end if;
 if company.timezone is null then return 'timezone_unknown'; end if;

 if msg.kind in ('initial','followup') and exists(select 1 from bd_messages where recipient=contact.email and send_attempted_at>now()-make_interval(hours=>(cfg->>'minimum_contact_gap_hours')::int)) then return 'contact_gap'; end if;
 if (select count(*) from bd_messages where send_attempted_at>now()-interval '24 hours')+(select count(*) from bd_notifications where emailed_at>now()-interval '24 hours')>=least((cfg->>'daily_email_limit')::int,(cfg->>'warmup_daily_limit')::int) then return 'daily_cap'; end if;
 if (select count(*) from bd_messages where send_attempted_at>now()-interval '24 hours' and split_part(recipient,'@',2)=split_part(contact.email,'@',2))>=(cfg->>'domain_daily_limit')::int then return 'domain_cap'; end if;
 if extract(isodow from now() at time zone company.timezone)>5
 or extract(hour from now() at time zone company.timezone)<(cfg->>'sending_start_hour')::int
 or extract(hour from now() at time zone company.timezone)>=(cfg->>'sending_end_hour')::int then return 'outside_window'; end if;
 update bd_messages set status='sending',send_attempted_at=now() where id=p_message;
 return 'reserved';
end $$;

-- A single transaction makes suppression immediate, including pending drafts/jobs.
create function public.bd_stop_conversation(p_conversation uuid,p_reason text,p_suppress boolean default false)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare email_address text;
begin
 update bd_conversations set paused=true,handoff_reason=p_reason,context_version=context_version+1 where id=p_conversation;
 update bd_messages set status='cancelled' where conversation_id=p_conversation and status in ('pending','draft');
 update bd_followups set status='cancelled',reason=p_reason where conversation_id=p_conversation and status in ('pending','scheduled');
 update bd_tasks set status='cancelled' where status in ('pending','retry','paused') and payload->>'conversation_id'=p_conversation::text;
 if p_suppress then
  select c.email into email_address from bd_conversations v join bd_contacts c on c.id=v.contact_id where v.id=p_conversation;
  insert into bd_suppressions(email,reason) values(email_address,p_reason) on conflict(email) do nothing;
  update bd_opportunities set status='unsubscribed' where id=(select opportunity_id from bd_conversations where id=p_conversation);
 end if;
end $$;

create function public.bd_emergency_stop(p_actor text) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 update bd_settings set config=config||'{"emergency_stop":true,"paused":true}'::jsonb,updated_at=now() where id;
 update bd_tasks set status='cancelled' where status in ('pending','retry','paused') and kind in ('send','outreach','reply','followup','meeting','notify');
 update bd_messages set status='cancelled' where status in ('pending','draft') and direction='outbound';
 update bd_followups set status='cancelled',reason='Emergency stop' where status in ('pending','scheduled');
 insert into bd_audit(actor,action) values(p_actor,'emergency_stop');
end $$;

-- Persist history, invalidate stale drafts, apply hard boundaries and enqueue the
-- next step in one transaction. A crash cannot save an email but lose its handoff.
create function public.bd_save_settings(p_config jsonb) returns void
language sql security definer set search_path=public,pg_temp as $$
 update bd_settings set config=(p_config-'paused'-'emergency_stop')||jsonb_build_object('paused',config->'paused','emergency_stop',config->'emergency_stop'),updated_at=now() where id;
$$;
create function public.bd_set_pause(p_paused boolean) returns void
language sql security definer set search_path=public,pg_temp as $$
 update bd_settings set config=jsonb_set(config,'{paused}',to_jsonb(p_paused)),updated_at=now() where id;
$$;
create function public.bd_clear_emergency(p_actor text) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 update bd_settings set config=config||'{"emergency_stop":false,"paused":true}'::jsonb,updated_at=now() where id;
 insert into bd_audit(actor,action) values(p_actor,'clear_emergency_stop');
end $$;

create function public.bd_ingest_inbound(p_conversation uuid,p_event jsonb,p_boundary text)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare conv bd_conversations; message_uuid uuid; note_id uuid; reason text;
begin
 select * into conv from bd_conversations where id=p_conversation for update;
 if conv.id is null then raise exception 'Conversation not found'; end if;
 insert into bd_messages(conversation_id,direction,kind,sender,recipient,subject,body,status,provider,provider_message_id,internet_message_id,in_reply_to,dedupe_key)
 values(conv.id,'inbound','reply',p_event->>'from',p_event->>'to',p_event->>'subject',p_event->>'text','received',p_event->>'provider',p_event->>'provider_message_id',p_event->>'message_id',p_event->>'in_reply_to','inbound:'||(p_event->>'provider')||':'||(p_event->>'provider_message_id'))
 on conflict do nothing returning id into message_uuid;
 if message_uuid is null then return null; end if;
 update bd_conversations set last_inbound_at=(p_event->>'received_at')::timestamptz,context_version=context_version+1 where id=conv.id;
 update bd_messages set status='cancelled' where conversation_id=conv.id and direction='outbound' and status in ('pending','draft');
 update bd_followups set status='cancelled',reason='Prospect replied' where conversation_id=conv.id and status in ('pending','scheduled');
 update bd_opportunities set status='responded',last_interaction_at=(p_event->>'received_at')::timestamptz where id=conv.opportunity_id and status not in ('unsubscribed','lost','closed','meeting_booked');
 if p_boundary in ('unsubscribe','decline') then
  perform bd_stop_conversation(conv.id,p_boundary,p_boundary='unsubscribe');
  if p_boundary='decline' then update bd_opportunities set status='lost' where id=conv.opportunity_id; end if;
 elsif p_boundary='human' or not (p_event->>'sender_authenticated')::boolean then
  reason=case when p_boundary='human' then 'Pricing, proposal, negotiation or legal decision requires owner' else 'Sender authentication could not be verified' end;
  perform bd_stop_conversation(conv.id,reason,false);
  insert into bd_notifications(conversation_id,category,title,detail,dedupe_key) values(conv.id,'human_input','Your input: '||(p_event->>'subject'),reason,'handoff:'||message_uuid) returning id into note_id;
  perform bd_enqueue('conversation','notify',jsonb_build_object('notification_id',note_id),'notify:'||note_id,now(),20);
 elsif not conv.paused and p_boundary is distinct from 'automated' and not (p_event->>'automated')::boolean then
  perform bd_enqueue('conversation','reply',jsonb_build_object('conversation_id',conv.id,'inbound_id',message_uuid),'reply:'||message_uuid,now(),10);
 end if;
 return message_uuid;
end $$;

create function public.bd_schedule() returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare source bd_sources; followup bd_followups; slot text;
begin
 if not pg_try_advisory_xact_lock(180012011) then return; end if;
 if exists(select 1 from bd_settings where (config->>'paused')::boolean or (config->>'emergency_stop')::boolean) then return; end if;
 if not exists(select 1 from bd_workers where id='retention-maintenance' and heartbeat_at>now()-interval '24 hours') then
  -- Retain counts, dedupe IDs, provenance and suppressions; remove old message
  -- bodies and research from inactive conversations. Never silently erase active memory.
  update bd_conversations set paused=true,handoff_reason='Retention period elapsed; review before resuming',context_version=context_version+1
    where coalesce(last_inbound_at,last_outbound_at,created_at)<now()-make_interval(days=>(select (config->>'retention_days')::int from bd_settings)) and not paused;
  update bd_messages set body='[Content removed under the retention policy]' where created_at<now()-make_interval(days=>(select (config->>'retention_days')::int from bd_settings)) and body<>'[Content removed under the retention policy]';
  update bd_research set report='{"retained":false}'::jsonb where researched_at<now()-make_interval(days=>(select (config->>'retention_days')::int from bd_settings));
  update bd_tasks set payload=payload-'text' where kind='inbox' and status='succeeded' and completed_at<now()-make_interval(days=>(select (config->>'retention_days')::int from bd_settings));
  update bd_meetings set briefing='{"retained":false}'::jsonb where ends_at<now()-make_interval(days=>(select (config->>'retention_days')::int from bd_settings));
  delete from bd_rate_limits where window_started_at<now()-interval '1 day';
  insert into bd_workers(id,version) values('retention-maintenance','1') on conflict(id) do update set heartbeat_at=now();
 end if;
 for source in select * from bd_sources s where enabled and terms_verified_at is not null and (last_polled_at is null or last_polled_at<now()-make_interval(mins=>greatest(interval_minutes,(select (config->>'discovery_interval_minutes')::int from bd_settings)))) and not exists(select 1 from bd_tasks t where t.kind='discover' and t.payload->>'source_id'=s.id::text and t.status in ('pending','retry','running')) loop
  slot=floor(extract(epoch from now())/(greatest(source.interval_minutes,(select (config->>'discovery_interval_minutes')::int from bd_settings))*60))::text;
  perform bd_enqueue('discovery','discover',jsonb_build_object('source_id',source.id),'discover:'||source.id||':'||slot);
 end loop;
 for followup in select * from bd_followups where status='pending' and due_at<=now() for update skip locked loop
  perform bd_enqueue('followup','followup',jsonb_build_object('conversation_id',followup.conversation_id,'after_message_id',followup.after_message_id),'followup:'||followup.id,followup.due_at);
  update bd_followups set status='scheduled' where id=followup.id;
 end loop;
end $$;

create function public.bd_rate_limit(p_key text,p_max int) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
declare total int;
begin
 insert into bd_rate_limits(key) values(p_key) on conflict(key) do update set
 requests=case when bd_rate_limits.window_started_at<now()-interval '1 minute' then 1 else bd_rate_limits.requests+1 end,
 window_started_at=case when bd_rate_limits.window_started_at<now()-interval '1 minute' then now() else bd_rate_limits.window_started_at end
 returning requests into total;
 return total<=p_max;
end $$;

create function public.bd_reserve_notification(p_id uuid) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
declare cfg jsonb;
begin
 select config into cfg from bd_settings where id for update;
 if (cfg->>'mode')<>'production' or (cfg->>'paused')::boolean or (cfg->>'emergency_stop')::boolean then return false; end if;
 if (select count(*) from bd_messages where send_attempted_at>now()-interval '24 hours')+(select count(*) from bd_notifications where emailed_at>now()-interval '24 hours')>=least((cfg->>'daily_email_limit')::int,(cfg->>'warmup_daily_limit')::int) then return false; end if;
 update bd_notifications set emailed_at=now() where id=p_id and emailed_at is null;
 return found;
end $$;

-- No public execution of privileged functions; only the worker/server service key.
create function public.bd_metrics() returns jsonb language sql stable security definer set search_path=public,pg_temp as $$
 select jsonb_build_object(
 'opportunities',(select count(*) from bd_opportunities),
 'qualified',(select count(*) from bd_opportunities where qualified_at is not null and status not in ('disqualified','lost','unsubscribed')),
 'contacted',(select count(distinct conversation_id) from bd_messages where direction='outbound' and status in ('sent','delivered')),
 'active_conversations',(select count(*) from bd_conversations where last_inbound_at is not null and not paused),
 'replies',(select count(*) from bd_messages where direction='inbound'),
 'meeting_requests',(select count(*) from bd_opportunities where status='meeting_requested'),
 'confirmed_meetings',(select count(distinct conversation_id) from bd_meetings where status='confirmed' and attendee_accepted and (qualification_snapshot->>'qualified')::boolean),
 'meetings_this_week',(select count(distinct conversation_id) from bd_meetings where status='confirmed' and attendee_accepted and (qualification_snapshot->>'qualified')::boolean and starts_at>=date_trunc('week',now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos' and starts_at<(date_trunc('week',now() at time zone 'Africa/Lagos')+interval '7 days') at time zone 'Africa/Lagos'),
 'won',(select count(*) from bd_opportunities where status='closed'),
 'pipeline_usd',(select coalesce(sum(estimated_value_usd),0) from bd_opportunities where qualified_at is not null and status not in ('closed','lost','unsubscribed','disqualified')),
 'sent',(select count(*) from bd_messages where direction='outbound' and status in ('sent','delivered','bounced')),
 'delivered',(select count(*) from bd_messages where direction='outbound' and delivered_at is not null),
 'bounced',(select count(*) from bd_messages where status='bounced'),
 'ai_cost_usd',(select coalesce(sum(cost_usd),0) from bd_ai_usage),
 'ai_reserved_usd',(select coalesce(sum(greatest(cost_usd,reserved_usd)),0) from bd_ai_usage where created_at>=date_trunc('month',now())),
 'ai_tokens',(select coalesce(sum(input_tokens+output_tokens),0) from bd_ai_usage),
 'positive_conversations',(select count(*) from bd_conversations where sentiment='positive'),
 'followup_replies',(select count(distinct m.conversation_id) from bd_messages m where m.direction='inbound' and exists(select 1 from bd_messages f where f.conversation_id=m.conversation_id and f.kind='followup' and f.sent_at<m.created_at)),
 'average_response_hours',(select avg(extract(epoch from (first_in.received_at-first_out.sent_at))/3600) from bd_conversations c cross join lateral(select min(sent_at) as sent_at from bd_messages m where m.conversation_id=c.id and m.direction='outbound') first_out cross join lateral(select min(created_at) as received_at from bd_messages m where m.conversation_id=c.id and m.direction='inbound' and m.created_at>first_out.sent_at) first_in)
 );
$$;

do $$ declare fn record; begin
 for fn in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname like 'bd_%' and p.proname<>'bd_has_role' loop
 execute format('revoke all on function %s from public,anon,authenticated',fn.signature);
 execute format('grant execute on function %s to service_role',fn.signature);
 end loop;
end $$;
revoke all on function public.bd_has_role(text[]) from public;
grant execute on function public.bd_has_role(text[]) to authenticated,service_role;
commit;
