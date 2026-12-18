import type { Json } from "@/types/database.types";

export type LeadStatus =
  | "new"
  | "researching"
  | "qualified"
  | "disqualified"
  | "ready_for_outreach"
  | "contacted"
  | "responded"
  | "negotiating"
  | "meeting_requested"
  | "meeting_booked"
  | "closed"
  | "lost"
  | "unsubscribed";
export type AgentId =
  | "discovery"
  | "research"
  | "qualification"
  | "outreach"
  | "conversation"
  | "followup"
  | "meeting";
export type TaskKind =
  | "discover"
  | "research"
  | "qualify"
  | "outreach"
  | "send"
  | "inbox"
  | "reply"
  | "followup"
  | "meeting"
  | "calendar_sync"
  | "inbox_poll"
  | "notify";
export type ProviderId =
  "groq" | "openrouter" | "nvidia" | "moonshot" | "openai";
export type Task = {
  id: string;
  agent_id: AgentId;
  kind: TaskKind;
  payload: Json;
  dedupe_key: string;
  status: string;
  priority: number;
  attempts: number;
  max_attempts: number;
  run_after: string;
  locked_until: string | null;
  lease_token: string | null;
  last_error: string | null;
  result: Json;
  created_at: string;
  completed_at: string | null;
};
export type Company = {
  id: string;
  name: string;
  domain: string;
  website: string;
  industry: string | null;
  country: string | null;
  timezone: string | null;
  description: string | null;
  created_at: string;
};
export type Contact = {
  id: string;
  company_id: string;
  name: string | null;
  role: string | null;
  email: string;
  source_url: string;
  evidence: string;
  lawful_basis: string;
  verified_at: string;
  created_at: string;
};
export type Opportunity = {
  id: string;
  company_id: string;
  contact_id: string | null;
  source_id: string | null;
  source_url: string;
  fingerprint: string;
  title: string;
  requirements: string;
  evidence: Json;
  estimated_value_usd: number | null;
  expires_at: string | null;
  status: LeadStatus;
  score: number | null;
  score_breakdown: Json;
  qualification_reason: string | null;
  qualified_at: string | null;
  discovered_at: string;
  last_interaction_at: string | null;
  next_action_at: string | null;
};
export type Conversation = {
  id: string;
  opportunity_id: string;
  contact_id: string;
  subject: string;
  paused: boolean;
  handoff_reason: string | null;
  intent: string | null;
  sentiment: string | null;
  context_version: number;
  last_inbound_at: string | null;
  last_outbound_at: string | null;
  followup_count: number;
  created_at: string;
};
export type Message = {
  id: string;
  conversation_id: string;
  direction: "inbound" | "outbound";
  kind: string;
  sender: string;
  recipient: string;
  subject: string;
  body: string;
  status: string;
  provider: string | null;
  provider_message_id: string | null;
  internet_message_id: string | null;
  in_reply_to: string | null;
  dedupe_key: string;
  context_version: number;
  send_attempted_at: string | null;
  sent_at: string | null;
  delivered_at: string | null;
  created_at: string;
};
export type Provider = {
  id: ProviderId;
  enabled: boolean;
  model: string;
  tasks: string[];
  priority: number;
  daily_request_limit: number;
  monthly_budget_usd: number;
  input_usd_per_million: number;
  output_usd_per_million: number;
  max_output_tokens: number;
  terms_verified_at: string | null;
  pricing_verified_at: string | null;
  production_allowed: boolean;
  cooldown_until: string | null;
  last_error: string | null;
};
export type Meeting = {
  id: string;
  conversation_id: string;
  provider_event_id: string;
  status: "proposed" | "confirmed" | "cancelled";
  starts_at: string;
  ends_at: string;
  timezone: string;
  attendee_email: string;
  attendee_accepted: boolean;
  qualification_snapshot: Json;
  briefing: Json;
  event_url: string | null;
  created_at: string;
};
export type Source = {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  terms_verified_at: string | null;
  interval_minutes: number;
  last_polled_at: string | null;
  last_error: string | null;
  created_at: string;
};
export type BdRows = {
  bd_members: {
    user_id: string;
    role: "owner" | "operator" | "viewer";
    created_at: string;
  };
  bd_settings: { id: boolean; config: Json; updated_at: string };
  bd_agents: {
    id: AgentId;
    label: string;
    enabled: boolean;
    permissions: string[];
  };
  bd_sources: Source;
  bd_companies: Company;
  bd_contacts: Contact;
  bd_opportunities: Opportunity;
  bd_research: {
    id: string;
    opportunity_id: string;
    report: Json;
    sources: Json;
    researched_at: string;
  };
  bd_conversations: Conversation;
  bd_messages: Message;
  bd_followups: {
    id: string;
    conversation_id: string;
    after_message_id: string;
    due_at: string;
    status: string;
    reason: string | null;
    created_at: string;
  };
  bd_meetings: Meeting;
  bd_providers: Provider;
  bd_ai_usage: {
    id: string;
    provider_id: ProviderId;
    task_id: string | null;
    task_type: string;
    model: string;
    status: string;
    input_tokens: number;
    output_tokens: number;
    reserved_usd: number;
    cost_usd: number;
    duration_ms: number | null;
    error_code: string | null;
    created_at: string;
  };
  bd_tasks: Task;
  bd_executions: {
    id: string;
    task_id: string;
    lease_token: string;
    status: string;
    detail: string | null;
    duration_ms: number | null;
    created_at: string;
  };
  bd_workers: { id: string; heartbeat_at: string; version: string };
  bd_suppressions: { email: string; reason: string; created_at: string };
  bd_notifications: {
    id: string;
    conversation_id: string | null;
    category: string;
    title: string;
    detail: string;
    dedupe_key: string;
    read_at: string | null;
    emailed_at: string | null;
    created_at: string;
  };
  bd_audit: {
    id: string;
    actor: string;
    action: string;
    entity_id: string | null;
    detail: Json;
    created_at: string;
  };
  bd_rate_limits: { key: string; window_started_at: string; requests: number };
};
export type BdDatabase = {
  public: {
    Tables: {
      [K in keyof BdRows]: {
        Row: BdRows[K];
        Insert: Partial<BdRows[K]>;
        Update: Partial<BdRows[K]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      bd_enqueue: {
        Args: {
          p_agent: string;
          p_kind: string;
          p_payload: Json;
          p_dedupe: string;
          p_run_after?: string;
          p_priority?: number;
        };
        Returns: string;
      };
      bd_claim_task: { Args: Record<string, never>; Returns: Task[] };
      bd_reserve_ai: {
        Args: {
          p_provider: string;
          p_task: string;
          p_type: string;
          p_estimate: number;
          p_input_tokens: number;
        };
        Returns: string | null;
      };
      bd_reserve_send: { Args: { p_message: string }; Returns: string };
      bd_stop_conversation: {
        Args: {
          p_conversation: string;
          p_reason: string;
          p_suppress?: boolean;
        };
        Returns: undefined;
      };
      bd_emergency_stop: { Args: { p_actor: string }; Returns: undefined };
      bd_save_settings: { Args: { p_config: Json }; Returns: undefined };
      bd_set_pause: { Args: { p_paused: boolean }; Returns: undefined };
      bd_clear_emergency: { Args: { p_actor: string }; Returns: undefined };
      bd_metrics: { Args: Record<string, never>; Returns: Json };
      bd_ingest_inbound: {
        Args: {
          p_conversation: string;
          p_event: Json;
          p_boundary: string | null;
        };
        Returns: string | null;
      };
      bd_schedule: { Args: Record<string, never>; Returns: undefined };
      bd_rate_limit: {
        Args: { p_key: string; p_max: number };
        Returns: boolean;
      };
      bd_reserve_notification: { Args: { p_id: string }; Returns: boolean };
    };
  };
};
