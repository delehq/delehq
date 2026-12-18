-- DESTRUCTIVE rollback, review and export BD data before running.
-- Stop the worker and disable production first. No existing portfolio objects
-- are included. CASCADE removes only dependencies of these explicitly named
-- subsystem tables/functions; review external dependencies before applying.
begin;
drop table if exists public.bd_executions,public.bd_ai_usage,public.bd_followups,
 public.bd_meetings,public.bd_messages,public.bd_notifications,public.bd_tasks,
 public.bd_conversations,public.bd_research,public.bd_opportunities,
 public.bd_contacts,public.bd_companies,public.bd_sources,public.bd_providers,
 public.bd_workers,public.bd_suppressions,public.bd_audit,public.bd_rate_limits,
 public.bd_agents,public.bd_settings,public.bd_members cascade;
drop function if exists public.bd_has_role(text[]);
drop function if exists public.bd_enqueue(text,text,jsonb,text,timestamptz,int);
drop function if exists public.bd_claim_task();
drop function if exists public.bd_reserve_ai(text,uuid,text,numeric,int);
drop function if exists public.bd_reserve_send(uuid);
drop function if exists public.bd_stop_conversation(uuid,text,boolean);
drop function if exists public.bd_emergency_stop(text);
drop function if exists public.bd_save_settings(jsonb);
drop function if exists public.bd_set_pause(boolean);
drop function if exists public.bd_clear_emergency(text);
drop function if exists public.bd_ingest_inbound(uuid,jsonb,text);
drop function if exists public.bd_schedule();
drop function if exists public.bd_metrics();
drop function if exists public.bd_rate_limit(text,int);
drop function if exists public.bd_reserve_notification(uuid);
drop function if exists public.bd_update_next_action();
commit;
