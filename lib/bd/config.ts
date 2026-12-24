import { z } from "zod";

export const SettingsSchema = z
  .object({
    mode: z.enum(["simulation", "production"]).default("simulation"),
    paused: z.boolean().default(true),
    emergency_stop: z.boolean().default(false),
    minimum_deal_usd: z.number().min(0).max(100000000).default(5000),
    weekly_meeting_target: z.number().int().min(1).max(100).default(1),
    qualification_threshold: z.number().int().min(1).max(100).default(70),
    daily_email_limit: z.number().int().min(0).max(10000).default(100),
    warmup_daily_limit: z.number().int().min(0).max(10000).default(10),
    domain_daily_limit: z.number().int().min(1).max(100).default(3),
    minimum_contact_gap_hours: z.number().int().min(24).max(720).default(48),
    max_followups: z.number().int().min(0).max(5).default(3),
    followup_days: z
      .array(z.number().int().min(2).max(90))
      .min(1)
      .max(5)
      .default([3, 7, 14]),
    sending_start_hour: z.number().int().min(0).max(23).default(9),
    sending_end_hour: z.number().int().min(1).max(24).default(17),
    owner_timezone: z.string().refine(isTimezone).default("Africa/Lagos"),
    target_countries: z
      .array(z.string().min(2).max(80))
      .max(250)
      .default(["GLOBAL"]),
    target_industries: z.array(z.string().max(100)).max(50).default([]),
    services: z
      .array(z.string().min(3).max(150))
      .min(1)
      .max(20)
      .default([
        "Backend engineering and API development",
        "Custom web application development",
        "AI integrations and business automation",
        "Mobile application development",
        "Software architecture and modernization",
        "Cloud infrastructure and DevOps",
      ]),
    discovery_interval_minutes: z
      .number()
      .int()
      .min(15)
      .max(10080)
      .default(360),
    monthly_ai_budget_usd: z.number().min(0).max(10000).default(0),
    daily_ai_request_limit: z.number().int().min(0).max(10000).default(100),
    approved_countries: z
      .array(z.string().regex(/^[A-Z]{2}$/))
      .max(250)
      .default([]),
    sender_identity: z
      .string()
      .min(3)
      .max(120)
      .regex(/^[^\r\n]+$/)
      .default("DeleDev"),
    postal_address: z.string().max(500).default(""),
    domain_ready: z.boolean().default(false),
    provider_terms_verified: z.boolean().default(false),
    retention_days: z.number().int().min(90).max(3650).default(365),
    template_initial: z
      .string()
      .max(3000)
      .default(
        "Introduce yourself briefly as John Ayodele Miracle, Founder of DeleDev. Show you understand the prospect's business and highlight 1-2 concrete operational outcomes DeleDev can help improve (reducing manual admin, automating repetitive workflows, internal reporting, or custom platforms). Avoid generic proposals or asking them to list requirements—invite them to a brief 15-minute discovery conversation next week.",
      ),
    template_reply: z
      .string()
      .max(3000)
      .default(
        "Acknowledge the prospect's latest message directly without re-introducing yourself, answer clearly from verified context, focus on practical value, and suggest a brief 15-minute discovery call as the next step.",
      ),
    template_followup: z
      .string()
      .max(3000)
      .default(
        "Follow up with one fresh, practical value angle relevant to the prospect's industry (e.g. automating manual reporting, unifying internal workflows, or modernizing operational software) rather than repeating the first email. Invite them to a quick 15-minute call and make it easy to decline.",
      ),
  })
  .refine(
    (v) => v.sending_start_hour < v.sending_end_hour,
    "Sending window must end after it starts",
  );
export type Settings = z.infer<typeof SettingsSchema>;
export function isTimezone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format();
    return true;
  } catch {
    return false;
  }
}
export const defaultSettings = () => SettingsSchema.parse({});
export const TASK_AGENTS = {
  discover: "discovery",
  research: "research",
  qualify: "qualification",
  outreach: "outreach",
  send: "outreach",
  inbox: "conversation",
  reply: "conversation",
  followup: "followup",
  meeting: "meeting",
  calendar_sync: "meeting",
  inbox_poll: "conversation",
  notify: "conversation",
} as const;
export class DeferredError extends Error {
  constructor(
    message: string,
    public delayMs = 900000,
  ) {
    super(message);
    this.name = "DeferredError";
  }
}
export class PermanentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PermanentError";
  }
}
export function retryDelay(attempt: number, random = Math.random()) {
  return (
    Math.min(3600000, 30000 * 2 ** Math.max(0, attempt - 1)) +
    Math.floor(random * 10000)
  );
}
