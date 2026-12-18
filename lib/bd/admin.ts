import { z } from "zod";
import { SettingsSchema } from "./config";
import {
  checked,
  settings,
  enqueue,
  audit,
  stopConversation,
  type Store,
} from "./store";
import { domainReadiness, fromAddress, productionEnabled } from "./email";
import { AccessError } from "./auth";
import { publicUrl } from "./network";

const UUID = z.string().uuid();
export const AdminCommand = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("settings"),
    settings: z.record(z.string(), z.unknown()),
    activation: z.literal("ENABLE_PRODUCTION").optional(),
  }),
  z.object({ action: z.literal("pause"), paused: z.boolean() }),
  z.object({ action: z.literal("emergency_stop") }),
  z.object({ action: z.literal("clear_emergency_stop") }),
  z.object({ action: z.literal("takeover"), conversation_id: UUID }),
  z.object({ action: z.literal("resume"), conversation_id: UUID }),
  z.object({
    action: z.literal("agent"),
    id: z.enum([
      "discovery",
      "research",
      "qualification",
      "outreach",
      "conversation",
      "followup",
      "meeting",
    ]),
    enabled: z.boolean(),
  }),
  z.object({ action: z.literal("discover"), source_id: UUID.optional() }),
  z.object({ action: z.literal("retry"), task_id: UUID }),
  z.object({ action: z.literal("cancel"), task_id: UUID }),
  z.object({ action: z.literal("read_notification"), id: UUID }),
  z.object({
    action: z.literal("source"),
    name: z.string().min(3).max(120),
    url: z.url().max(2000),
    terms_verified: z.literal(true),
    interval_minutes: z.number().int().min(15).max(10080),
  }),
  z.object({
    action: z.literal("source_enabled"),
    id: UUID,
    enabled: z.boolean(),
  }),
  z.object({
    action: z.literal("provider"),
    id: z.enum(["groq", "openrouter", "nvidia", "moonshot", "openai"]),
    enabled: z.boolean(),
    model: z
      .string()
      .min(2)
      .max(150)
      .regex(/^[a-zA-Z0-9_./:@+-]+$/),
    tasks: z
      .array(
        z.enum([
          "research",
          "classify",
          "outreach",
          "reply",
          "followup",
          "briefing",
        ]),
      )
      .min(1),
    priority: z.number().int().min(0).max(100),
    daily_request_limit: z.number().int().min(1).max(100000),
    monthly_budget_usd: z.number().min(0).max(10000),
    input_usd_per_million: z.number().min(0).max(1000),
    output_usd_per_million: z.number().min(0).max(1000),
    max_output_tokens: z.number().int().min(100).max(8192),
    terms_verified: z.literal(true),
    production_allowed: z.boolean(),
  }),
  z.object({
    action: z.literal("domain_check"),
    selector: z.string().min(1).max(100),
  }),
  z.object({
    action: z.literal("lead_status"),
    id: UUID,
    status: z.enum(["lost", "closed", "disqualified"]),
  }),
]);
export async function runAdminCommand(
  db: Store,
  actor: string,
  role: string,
  input: z.infer<typeof AdminCommand>,
) {
  if (role === "viewer")
    throw new AccessError("An operator or owner role is required", 403);
  if (
    [
      "settings",
      "clear_emergency_stop",
      "source",
      "source_enabled",
      "provider",
      "agent",
      "domain_check",
    ].includes(input.action) &&
    role !== "owner"
  )
    throw new AccessError("Owner role required", 403);
  switch (input.action) {
    case "settings": {
      const previous = await settings(db);
      const cfg = SettingsSchema.parse({
        ...previous,
        ...input.settings,
        paused: previous.paused,
        emergency_stop: previous.emergency_stop,
      });
      if (cfg.mode === "production" && previous.mode !== "production") {
        if (input.activation !== "ENABLE_PRODUCTION" || !productionEnabled())
          throw new AccessError(
            "Production activation requires the typed activation phrase and BD_PRODUCTION_ENABLED=true in the deployment",
            400,
          );
        if (
          !cfg.domain_ready ||
          !cfg.provider_terms_verified ||
          cfg.postal_address.length < 10 ||
          !cfg.approved_countries.length
        )
          throw new AccessError(
            "Complete sender readiness, postal address, provider terms and country policies before production activation",
            400,
          );
      }
      checked(await db.rpc("bd_save_settings", { p_config: cfg }));
      break;
    }
    case "pause":
      checked(await db.rpc("bd_set_pause", { p_paused: input.paused }));
      break;
    case "clear_emergency_stop":
      checked(await db.rpc("bd_clear_emergency", { p_actor: actor }));
      return { cleared: true, paused: true };
    case "emergency_stop":
      checked(await db.rpc("bd_emergency_stop", { p_actor: actor }));
      return { stopped: true };
    case "takeover":
      await stopConversation(db, input.conversation_id, "Human takeover");
      break;
    case "resume": {
      const conv = checked(
        await db
          .from("bd_conversations")
          .select()
          .eq("id", input.conversation_id)
          .single(),
      );
      const contact = checked(
        await db
          .from("bd_contacts")
          .select("email")
          .eq("id", conv.contact_id)
          .single(),
      );
      if (
        checked(
          await db
            .from("bd_suppressions")
            .select("email")
            .eq("email", contact.email)
            .maybeSingle(),
        )
      )
        throw new AccessError("Suppressed contacts cannot be resumed", 400);
      if (
        checked(
          await db
            .from("bd_messages")
            .select("id")
            .eq("conversation_id", conv.id)
            .in("status", ["unknown", "sending"])
            .limit(1),
        ).length
      )
        throw new AccessError(
          "Reconcile uncertain deliveries with the provider before resuming",
          400,
        );
      checked(
        await db
          .from("bd_conversations")
          .update({
            paused: false,
            handoff_reason: null,
            context_version: conv.context_version + 1,
          })
          .eq("id", conv.id),
      );
      break;
    }
    case "agent":
      checked(
        await db
          .from("bd_agents")
          .update({ enabled: input.enabled })
          .eq("id", input.id),
      );
      break;
    case "source": {
      publicUrl(input.url);
      checked(
        await db.from("bd_sources").insert({
          name: input.name,
          url: input.url,
          enabled: true,
          terms_verified_at: new Date().toISOString(),
          interval_minutes: input.interval_minutes,
        }),
      );
      break;
    }
    case "source_enabled":
      checked(
        await db
          .from("bd_sources")
          .update({ enabled: input.enabled })
          .eq("id", input.id),
      );
      break;
    case "provider": {
      const { action: _, terms_verified: __, ...provider } = input;
      void _;
      void __;
      if (provider.id === "nvidia" && provider.production_allowed)
        throw new AccessError(
          "NVIDIA trial is evaluation-only in this implementation",
          400,
        );
      checked(
        await db.from("bd_providers").upsert(
          {
            ...provider,
            terms_verified_at: new Date().toISOString(),
            pricing_verified_at: new Date().toISOString(),
          },
          { onConflict: "id" },
        ),
      );
      break;
    }
    case "discover": {
      const sources = checked(
        await db.from("bd_sources").select("id").eq("enabled", true),
      );
      for (const source of sources.filter(
        (s) => !input.source_id || s.id === input.source_id,
      ))
        await enqueue(
          db,
          "discover",
          { source_id: source.id },
          `manual-discover:${source.id}:${Math.floor(Date.now() / 60000)}`,
        );
      return { queued: sources.length };
    }
    case "retry": {
      const task = checked(
        await db.from("bd_tasks").select().eq("id", input.task_id).single(),
      );
      if (task.kind === "send")
        throw new AccessError(
          "Send tasks require delivery reconciliation and cannot be blindly retried",
          400,
        );
      if (!["dead", "cancelled", "paused"].includes(task.status))
        throw new AccessError("Only stopped or dead tasks can be retried", 400);
      checked(
        await db
          .from("bd_tasks")
          .update({
            status: "pending",
            attempts: 0,
            last_error: null,
            run_after: new Date().toISOString(),
            lease_token: null,
            locked_until: null,
          })
          .eq("id", task.id),
      );
      break;
    }
    case "cancel":
      checked(
        await db
          .from("bd_tasks")
          .update({ status: "cancelled" })
          .eq("id", input.task_id)
          .in("status", ["pending", "retry", "paused"]),
      );
      break;
    case "read_notification":
      checked(
        await db
          .from("bd_notifications")
          .update({ read_at: new Date().toISOString() })
          .eq("id", input.id),
      );
      break;
    case "domain_check":
      return domainReadiness(fromAddress().split("@")[1], input.selector);
    case "lead_status": {
      checked(
        await db
          .from("bd_opportunities")
          .update({ status: input.status })
          .eq("id", input.id),
      );
      const conv = checked(
        await db
          .from("bd_conversations")
          .select("id")
          .eq("opportunity_id", input.id)
          .maybeSingle(),
      );
      if (conv)
        await stopConversation(
          db,
          conv.id,
          `Owner marked opportunity ${input.status}`,
        );
      break;
    }
  }
  await audit(db, actor, input.action, "id" in input ? input.id : undefined);
  return { saved: true };
}
