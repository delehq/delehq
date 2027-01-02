import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { Store } from "./store";
import { checked, enqueue, settings, notify, stopConversation } from "./store";
import { DeferredError, PermanentError } from "./config";
import { leadContext, qualifyLead, hasBuyerContactEvidence } from "./discovery";
import { verifyEligibleEmail } from "./contact-providers";
import { resolveMx } from "node:dns/promises";
import { completeJson } from "./ai";
import {
  fromAddress,
  messageId,
  productionEnabled,
  sendEmail,
  unsubscribeUrl,
} from "./email";
import type { Task, Conversation } from "./types";

export const InboxEvent = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("inbound"),
    provider: z.enum(["gmail", "bridge"]),
    provider_message_id: z.string().min(1).max(250),
    message_id: z.string().min(3).max(500),
    in_reply_to: z.string().max(500).nullable().default(null),
    references: z.array(z.string().max(500)).max(50).default([]),
    from: z.email().transform((v) => v.toLowerCase()),
    to: z.email().transform((v) => v.toLowerCase()),
    subject: z.string().max(250),
    text: z.string().min(1).max(50000),
    sender_authenticated: z.boolean(),
    automated: z.boolean().default(false),
    received_at: z.iso.datetime(),
  }),
  z.object({
    type: z.enum(["delivered", "bounce", "complaint"]),
    provider: z.enum(["gmail", "resend", "bridge"]),
    provider_message_id: z.string().min(1).max(250),
    occurred_at: z.iso.datetime(),
  }),
]);
export function boundaryIntent(
  text: string,
): "unsubscribe" | "decline" | "human" | "automated" | null {
  const latest = text.split(/\n(?:On .+wrote:|>)/)[0];
  if (
    /\b(unsubscribe|remove me|stop (?:emailing|contacting|sending)|do not (?:email|contact)|don't (?:email|contact)|no (?:more|further) (?:emails|contact)|opt[ -]?out)\b/i.test(
      latest,
    )
  )
    return "unsubscribe";
  if (
    /\b(not interested|no thanks|no thank you|not a fit|we (?:decline|pass)|please stop)\b/i.test(
      latest,
    )
  )
    return "decline";
  if (
    /\b(price|pricing|quote|quotation|proposal|negotia\w*|contract|legal|agreement|nda|sign(?:ing|ed)?|budget approval|discount|guarantee|binding|liability)\b/i.test(
      latest,
    )
  )
    return "human";
  if (
    /\b(out of (?:the )?office|automatic reply|auto.?reply|delivery status notification)\b/i.test(
      latest,
    )
  )
    return "automated";
  return null;
}
export function validateDraft(subject: string, body: string) {
  if (/[\r\n]/.test(subject) || subject.length > 200 || body.length > 8000)
    throw new PermanentError("Invalid outgoing message shape");
  if (
    /\b(?:we|i)\s+(?:agree|accept|guarantee|promise|commit|will deliver|have signed)|\b(?:contract is signed|legally binding|our (?:clients|customers) include|we (?:helped|built|increased|delivered for))\b|(?:\$|USD\s*)\d/i.test(
      body,
    )
  )
    throw new PermanentError(
      "Message contains a commercial commitment or unsupported experience claim",
    );
  if (
    /\b(openstreetmap|google maps|map listing|directory listing|i(?:'m| am) an? ai\b|ai (?:business[- ]development )?assistant|on behalf of john)\b/i.test(
      body,
    )
  )
    throw new Error(
      "Draft mentioned a map/directory source or AI persona instead of writing as Founder John Ayodele Miracle",
    );
}
export async function conversationMemory(db: Store, id: string) {
  const conversation = checked(
    await db.from("bd_conversations").select().eq("id", id).single(),
  );
  const context = await leadContext(db, conversation.opportunity_id);
  const { data, error, count } = await db
    .from("bd_messages")
    .select("*", { count: "exact" })
    .eq("conversation_id", id)
    .order("created_at")
    .limit(200);
  checked({ data, error });
  if ((count ?? 0) > 200)
    throw new PermanentError(
      "Conversation exceeds safe automatic memory size; human review required",
    );
  return { ...context, conversation, messages: data ?? [] };
}
async function knowledgeBase() {
  const client = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
  const projects = checked(
    await client
      .from("projects")
      .select("title,summary,slug")
      .eq("is_published", true)
      .limit(20),
  );
  const services = checked(
    await client.from("services").select("title,description").limit(20),
  );
  return {
    website: "https://deledev.com",
    published_projects: projects,
    services,
  };
}
export async function draftMessage(
  db: Store,
  task: Task,
  conversation: Conversation,
  kind: "initial" | "reply" | "followup",
  extra?: string,
) {
  const memory = await conversationMemory(db, conversation.id);
  const cfg = await settings(db);
  if (conversation.paused)
    return { skipped: "Conversation is under human control" };
  if (memory.lead.status === "unsubscribed" || memory.lead.status === "lost")
    return { skipped: "Prospect declined or unsubscribed" };
  const schema = z.object({
    subject: z.string().min(3).max(180),
    body: z.string().min(20).max(4000),
    needs_human: z.boolean(),
    reason: z.string().max(500),
    evidence_quotes: z.array(z.string().min(3).max(500)).max(15),
  });
  const context = {
    ...memory,
    deledev: await knowledgeBase(),
    configured_services: cfg.services,
    kind,
    extra: extra ?? null,
    communication_template:
      kind === "initial"
        ? cfg.template_initial
        : kind === "reply"
          ? cfg.template_reply
          : cfg.template_followup,
  };
  const result = await completeJson(
    db,
    task.id,
    kind === "initial" ? "outreach" : kind === "reply" ? "reply" : "followup",
    `Write a concise personalized ${kind} email as John Ayodele Miracle, Founder of DeleDev. Write directly in first person ("I", "we at DeleDev") and never say you are an AI, bot, or assistant, or that you are writing on behalf of someone. Never mention OpenStreetMap, Google Maps, directories, scraping, or "I saw your listing". Do not mention your country, city, or location unless the prospect directly asks. Show genuine understanding of the prospect's actual business and industry from the research report and company overview. Lead with concrete business outcomes DeleDev can improve—such as reducing manual administrative work, automating repetitive operations, improving internal workflows and reporting, or building custom digital platforms—rather than generic service lists. Do NOT ask the prospect to do homework by explaining all their processes or listing desired features; instead, position DeleDev's relevant value and invite them to a brief 15-minute discovery call next week. Keep the email crisp, executive, and under 100 words, with one relevant, factual case-study link if the public evidence supports it and one specific question or simple next step. Honor the buyer’s stated procurement channel; do not fabricate their budget, role, or business problem. For followups, never repeat the first email or say "just bumping this up"—introduce one fresh, practical value angle relevant to their industry. Use the conversation history and never re-introduce yourself in an existing thread. Do not state prices, fabricated results, guarantees, or fake client case studies. Answer factual questions only when supported by context; otherwise needs_human=true. Include short evidence_quotes copied from context for factual statements about the company or opportunity. Do not include a signature, address, or unsubscribe footer; the application adds them. ${extra ?? ""}`,
    context,
    schema,
  );
  const norm = (s: string) =>
    s
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, "-")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  const extractStrings = (v: unknown): string[] => {
    if (typeof v === "string") return [v];
    if (Array.isArray(v)) return v.flatMap(extractStrings);
    if (v && typeof v === "object")
      return Object.values(v).flatMap(extractStrings);
    return [];
  };
  const corpus = norm(extractStrings(context).join(" "));
  if (result.evidence_quotes.some((q) => !corpus.includes(norm(q))))
    throw new Error("Draft contains unsupported evidence quotations");
  if (result.needs_human) {
    await stopConversation(
      db,
      conversation.id,
      result.reason || "Human input requested",
    );
    await notify(
      db,
      "human_input",
      "Your input is needed",
      result.reason,
      `draft-handoff:${task.id}`,
      conversation.id,
    );
    return { handoff: true };
  }
  validateDraft(result.subject, result.body);
  return saveDraft(db, task, conversation, kind, result.subject, result.body);
}
export async function saveDraft(
  db: Store,
  task: Task,
  conversation: Conversation,
  kind: "initial" | "reply" | "followup",
  subject: string,
  body: string,
) {
  const memory = await conversationMemory(db, conversation.id);
  const cfg = await settings(db);
  if (memory.conversation.paused) return { skipped: "Human takeover" };
  validateDraft(subject, body);
  const footer = `\n\nBest regards,\n\nJohn Ayodele Miracle\nFounder, DeleDev\nhttps://deledev.com\n\nTo stop these emails, reply unsubscribe. ${cfg.mode === "production" ? unsubscribeUrl(memory.contact!.email) : "[Unsubscribe link added in production]"}`;
  const lastInbound = [...memory.messages]
    .reverse()
    .find((m) => m.direction === "inbound");
  const id = crypto.randomUUID();
  const dedupe = `draft:${task.id}`;
  const row = checked(
    await db
      .from("bd_messages")
      .upsert(
        {
          id,
          conversation_id: conversation.id,
          direction: "outbound",
          kind,
          sender:
            process.env.BD_FROM_EMAIL ||
            process.env.GMAIL_USER ||
            "simulation@deledev.invalid",
          recipient: memory.contact!.email,
          subject: kind === "initial" ? subject : conversation.subject,
          body: body + footer,
          status: cfg.mode === "simulation" ? "simulated" : "pending",
          dedupe_key: dedupe,
          context_version: conversation.context_version,
          in_reply_to: lastInbound?.internet_message_id ?? null,
          internet_message_id:
            process.env.BD_FROM_EMAIL || process.env.GMAIL_USER
              ? messageId(id)
              : `<bd-${id}@deledev.invalid>`,
        },
        { onConflict: "dedupe_key", ignoreDuplicates: true },
      )
      .select(),
  );
  const saved =
    row?.[0] ??
    checked(
      await db.from("bd_messages").select().eq("dedupe_key", dedupe).single(),
    );
  if (saved.status === "pending")
    await enqueue(
      db,
      "send",
      { message_id: saved.id, conversation_id: conversation.id },
      `send:${saved.id}`,
    );
  return { message_id: saved.id, mode: cfg.mode };
}
export function prospectEmailAllowed(kind: string, lawfulBasis: string | null | undefined, lastInboundAt: string | null) {
  // Publicly available business contact information is not opt-in.
  return lawfulBasis === "consent" || (kind === "reply" && Boolean(lastInboundAt));
}
export async function outreach(db: Store, task: Task, id: string) {
  const context = await leadContext(db, id);
  if (
    !context.lead.qualified_at ||
    !context.contact ||
    context.lead.status !== "ready_for_outreach"
  )
    return { skipped: "Lead not ready" };
  const cfg = await settings(db);
  if (cfg.mode === "production" &&
      (!prospectEmailAllowed("initial", context.contact.lawful_basis, null) ||
       !qualifyLead(context.lead, context.company, context.contact, cfg).qualified)) {
    await notify(db, "opportunity_review", "Use the buyer’s official submission channel",
      `${context.lead.title}\n${context.lead.source_url}\nAutomatic outreach blocked: buyer permission or evidence insufficient.`,
      `official-channel:${id}`);
    return { skipped: "Unverified or unsolicited outreach" };
  }
  checked(
    await db.from("bd_conversations").upsert(
      {
        opportunity_id: id,
        contact_id: context.contact.id,
        subject: `Regarding ${context.lead.title}`,
      },
      { onConflict: "opportunity_id", ignoreDuplicates: true },
    ),
  );
  const conversation = checked(
    await db
      .from("bd_conversations")
      .select()
      .eq("opportunity_id", id)
      .single(),
  );
  return draftMessage(db, task, conversation, "initial");
}
export async function deliver(db: Store, id: string) {
  let message = checked(
    await db.from("bd_messages").select().eq("id", id).single(),
  );
  if (["sent", "delivered", "simulated", "cancelled"].includes(message.status))
    return { skipped: message.status };
  if (["sending", "unknown"].includes(message.status)) {
    checked(
      await db.from("bd_messages").update({ status: "unknown" }).eq("id", id),
    );
    await stopConversation(
      db,
      message.conversation_id,
      "Delivery outcome unknown; reconcile with provider before any resend",
    );
    await notify(
      db,
      "delivery_unknown",
      "Reconcile an email delivery",
      `Message ${id} has an uncertain delivery outcome. Automatic resend is blocked.`,
      `unknown:${id}`,
      message.conversation_id,
    );
    return { quarantined: true };
  }
  const cfg = await settings(db);
  if (cfg.mode !== "production" || !productionEnabled())
    throw new DeferredError(
      "Production sending is not explicitly activated",
      3600000,
    );
  if (message.direction !== "outbound" || message.status !== "pending") return { skipped: message.status };
  const memory = await conversationMemory(db, message.conversation_id);
  const allowed = prospectEmailAllowed(message.kind, memory.contact?.lawful_basis, memory.conversation.last_inbound_at);
  const verified = Boolean(memory.contact && memory.contact.email === message.recipient &&
    hasBuyerContactEvidence(memory.company.website, memory.contact) &&
    (message.kind === "reply" || qualifyLead(memory.lead, memory.company, memory.contact, cfg).qualified));
  if (!allowed || !verified) {
    await stopConversation(db, message.conversation_id, "No verified buyer permission or active opportunity; prospect email held");
    return { skipped: "Prospect email permission or evidence missing" };
  }
  if (message.kind !== "reply") {
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    const attempts = await db.from("bd_messages").select("id", { count: "exact", head: true })
      .eq("direction", "outbound").gte("sent_at", since);
    const bounces = await db.from("bd_messages").select("id", { count: "exact", head: true })
      .eq("direction", "outbound").eq("status", "bounced").gte("sent_at", since);
    if (attempts.error || bounces.error) throw new DeferredError("Deliverability check unavailable", 3600000);
    if ((attempts.count ?? 0) > 0 && (bounces.count ?? 0) / attempts.count! >= 0.04) {
      await notify(db, "delivery_risk", "Prospect email held: high bounce rate",
        "Recent bounce rate exceeds the provider limit. Review delivery health before initiating more email.", "bounce-rate-review");
      throw new DeferredError("Recent bounce rate is above provider limit", 86400000);
    }
  }
  // DNS confirms only a mail-capable domain, not that the individual mailbox exists.
  const mx = await resolveMx(message.recipient.split("@")[1]).catch(() => []);
  if (!mx.some(r => Boolean(r.exchange) && r.exchange !== ".")) {
    await stopConversation(db, message.conversation_id, "Recipient mail domain could not be verified");
    return { skipped: "Recipient domain verification failed" };
  }
  if (message.kind !== "reply" && process.env.BD_HUNTER_ENABLED === "true") {
    const verification = await verifyEligibleEmail(db, message.recipient, memory.contact!.id, memory.contact!.lawful_basis);
    if (verification === "invalid") {
      await stopConversation(db, message.conversation_id, "Individual recipient mailbox verification failed");
      return { skipped: "Individual mailbox verification failed" };
    }
    if (verification !== "valid") throw new DeferredError("Individual mailbox verification unavailable; email held", 3600000);
  }
  validateDraft(message.subject, message.body);
  const reservation = checked(
    await db.rpc("bd_reserve_send", { p_message: id }),
  );
  if (reservation !== "reserved") {
    if (
      [
        "not_pending",
        "suppressed",
        "conversation_changed",
        "unqualified",
      ].includes(reservation)
    ) {
      checked(
        await db
          .from("bd_messages")
          .update({ status: "cancelled" })
          .eq("id", id)
          .eq("status", "pending"),
      );
      return { skipped: reservation };
    }
    throw new DeferredError(`Send deferred: ${reservation}`, 3600000);
  }
  try {
    const current = await settings(db);
    const currentConversation = checked(
      await db
        .from("bd_conversations")
        .select()
        .eq("id", message.conversation_id)
        .single(),
    );
    if (
      current.paused ||
      current.emergency_stop ||
      currentConversation.paused ||
      currentConversation.context_version !== message.context_version
    ) {
      checked(
        await db
          .from("bd_messages")
          .update({ status: "cancelled" })
          .eq("id", message.id),
      );
      return {
        cancelled:
          "Conversation changed or automation stopped before transport call",
      };
    }
    checked(
      await db
        .from("bd_messages")
        .update({
          provider: process.env.BD_EMAIL_PROVIDER || "gmail",
          provider_message_id:
            (process.env.BD_EMAIL_PROVIDER || "gmail") === "gmail"
              ? message.internet_message_id
              : null,
        })
        .eq("id", message.id),
    );
    const result = await sendEmail(message, cfg.sender_identity);
    const now = new Date().toISOString();
    message = checked(
      await db
        .from("bd_messages")
        .update({
          status: "sent",
          provider: result.provider,
          provider_message_id: result.id,
          sent_at: now,
        })
        .eq("id", id)
        .select()
        .single(),
    );
    checked(
      await db
        .from("bd_conversations")
        .update({ last_outbound_at: now })
        .eq("id", message.conversation_id),
    );
    const conv = checked(
      await db
        .from("bd_conversations")
        .select()
        .eq("id", message.conversation_id)
        .single(),
    );
    checked(
      await db
        .from("bd_opportunities")
        .update({
          status: conv.last_inbound_at ? "responded" : "contacted",
          last_interaction_at: now,
        })
        .eq("id", conv.opportunity_id)
        .not("status", "in", "(meeting_booked,unsubscribed,lost,closed)"),
    );
    return { sent: id, provider: result.provider };
  } catch {
    checked(
      await db.from("bd_messages").update({ status: "unknown" }).eq("id", id),
    );
    await stopConversation(
      db,
      message.conversation_id,
      "Email delivery outcome is uncertain",
    );
    await notify(
      db,
      "delivery_unknown",
      "Check email delivery before resuming",
      `Message ${id} may have been accepted by the provider. No automatic resend will occur.`,
      `unknown:${id}`,
      message.conversation_id,
    );
    return { quarantined: true };
  }
}
export async function processInbox(
  db: Store,
  event: z.infer<typeof InboxEvent>,
) {
  if (event.type !== "inbound") {
    const message = checked(
      await db
        .from("bd_messages")
        .select()
        .eq("provider_message_id", event.provider_message_id)
        .eq("provider", event.provider)
        .maybeSingle(),
    );
    if (!message) {
      const occurredAt = Date.parse(event.occurred_at);
      if (Number.isFinite(occurredAt) && Date.now() - occurredAt > 600000)
        return { ignored: "Unmatched non-BD delivery event" };
      throw new DeferredError(
        "Delivery event arrived before its outbound record",
        60000,
      );
    }
    if (message.status === "sending")
      throw new DeferredError(
        "Delivery event awaits completion of the outbound attempt",
        60000,
      );
    if (event.type === "delivered") {
      if (!["sent", "unknown", "delivered"].includes(message.status))
        return {
          skipped: "Delivery cannot replace a terminal or unsent state",
        };
      checked(
        await db
          .from("bd_messages")
          .update({ status: "delivered", delivered_at: event.occurred_at })
          .eq("id", message.id)
          .in("status", ["sent", "unknown", "delivered"]),
      );
      const cfg = await settings(db);
      const conv = checked(
        await db
          .from("bd_conversations")
          .select()
          .eq("id", message.conversation_id)
          .single(),
      );
      if (!conv.paused && conv.followup_count < cfg.max_followups) {
        const interval =
          cfg.followup_days[
            Math.min(conv.followup_count, cfg.followup_days.length - 1)
          ];
        const due = new Date(
          Date.parse(event.occurred_at) + interval * 86400000,
        ).toISOString();
        checked(
          await db.from("bd_followups").upsert(
            {
              conversation_id: message.conversation_id,
              after_message_id: message.id,
              due_at: due,
            },
            { onConflict: "after_message_id", ignoreDuplicates: true },
          ),
        );
      }
    } else {
      checked(
        await db
          .from("bd_messages")
          .update({ status: "bounced" })
          .eq("id", message.id),
      );
      await stopConversation(db, message.conversation_id, event.type, true);
    }
    return { processed: event.type };
  }
  if (event.to !== fromAddress())
    throw new PermanentError(
      "Inbound email does not belong to the connected business account",
    );
  const ids = [event.in_reply_to, ...event.references].filter(
    (v): v is string => Boolean(v),
  );
  let conversationId: string | null = null;
  if (ids.length) {
    const matches = checked(
      await db
        .from("bd_messages")
        .select("conversation_id,recipient")
        .in("internet_message_id", ids)
        .eq("direction", "outbound"),
    );
    const unique = [
      ...new Set(
        matches
          .filter((m) => m.recipient === event.from)
          .map((m) => m.conversation_id),
      ),
    ];
    if (unique.length === 1) conversationId = unique[0];
  }
  if (!conversationId) {
    if (boundaryIntent(event.text) === "unsubscribe") {
      checked(
        await db
          .from("bd_suppressions")
          .upsert(
            { email: event.from, reason: "Unthreaded unsubscribe request" },
            { onConflict: "email", ignoreDuplicates: true },
          ),
      );
      const contact = checked(
        await db
          .from("bd_contacts")
          .select("id")
          .eq("email", event.from)
          .maybeSingle(),
      );
      if (contact)
        for (const conv of checked(
          await db
            .from("bd_conversations")
            .select("id")
            .eq("contact_id", contact.id),
        ))
          await stopConversation(db, conv.id, "Unsubscribed", true);
      return { unsubscribed: true };
    }
    await notify(
      db,
      "unmatched_inbox",
      "Review an unmatched inbox message",
      `From ${event.from}: ${event.subject}. No safe existing thread match; no automatic reply.`,
      `unmatched:${event.provider}:${event.provider_message_id}`,
    );
    return { unmatched: true };
  }
  const intent = boundaryIntent(event.text);
  const id = checked(
    await db.rpc("bd_ingest_inbound", {
      p_conversation: conversationId,
      p_event: event,
      p_boundary: intent,
    }),
  );
  return { received: id, boundary: intent };
}
export async function reply(db: Store, task: Task, id: string) {
  const memory = await conversationMemory(db, id);
  if (memory.conversation.paused) return { skipped: "Human takeover" };
  const last = [...memory.messages]
    .reverse()
    .find((m) => m.direction === "inbound");
  if (!last) throw new PermanentError("Reply task has no inbound context");
  const taskPayload = task.payload as { inbound_id?: string };
  if (taskPayload.inbound_id && taskPayload.inbound_id !== last.id)
    return { skipped: "A newer inbound message superseded this reply" };
  const schema = z.object({
    intent: z.enum([
      "question",
      "interested",
      "meeting",
      "more_time",
      "negative",
      "unsubscribe",
      "human_input",
    ]),
    sentiment: z.enum(["positive", "neutral", "negative"]),
    reason: z.string().max(500),
    defer_until: z.iso.datetime().nullable(),
    source_quote: z.string().max(1000),
  });
  const analysis = await completeJson(
    db,
    task.id,
    "classify",
    "Classify the latest inbound email using all conversation history. Technical questions not directly answered by the verified knowledge require human_input. Pricing, proposals and commitments always require human_input. A requested delay needs an exact source quote and a clear date; otherwise use human_input.",
    memory,
    schema,
  );
  checked(
    await db
      .from("bd_conversations")
      .update({ intent: analysis.intent, sentiment: analysis.sentiment })
      .eq("id", id),
  );
  if (["negative", "unsubscribe", "human_input"].includes(analysis.intent)) {
    await stopConversation(
      db,
      id,
      analysis.reason,
      analysis.intent === "unsubscribe",
    );
    if (analysis.intent === "negative")
      checked(
        await db
          .from("bd_opportunities")
          .update({ status: "lost" })
          .eq("id", memory.lead.id),
      );
    if (analysis.intent === "human_input")
      await notify(
        db,
        "human_input",
        "A prospect needs your input",
        analysis.reason,
        `intent:${last.id}`,
        id,
      );
    return { intent: analysis.intent };
  }
  if (analysis.intent === "meeting") {
    checked(
      await db
        .from("bd_opportunities")
        .update({ status: "meeting_requested" })
        .eq("id", memory.lead.id),
    );
    await notify(
      db,
      "meeting_requested",
      `Meeting requested: ${memory.company.name}`,
      `${memory.contact?.name || memory.contact?.email}. ${memory.lead.title}. ${analysis.reason}`,
      `meeting-request:${last.id}`,
      id,
    );
    await enqueue(
      db,
      "meeting",
      { conversation_id: id },
      `meeting:${last.id}`,
      new Date(),
      15,
    );
    return { meeting_requested: true };
  }
  if (analysis.intent === "more_time") {
    const date = analysis.defer_until ? Date.parse(analysis.defer_until) : NaN;
    if (
      !analysis.source_quote ||
      !last.body.includes(analysis.source_quote) ||
      !analysis.source_quote.includes(
        analysis.defer_until?.slice(0, 10) ?? "INVALID_DATE",
      ) ||
      !Number.isFinite(date) ||
      date < Date.now() + 86400000 ||
      date > Date.now() + 90 * 86400000
    ) {
      await stopConversation(
        db,
        id,
        "Ambiguous request to defer; owner must choose a follow-up date",
      );
      await notify(
        db,
        "human_input",
        "Clarify a requested follow-up date",
        analysis.reason,
        `defer:${last.id}`,
        id,
      );
      return { handoff: true };
    }
    await enqueue(
      db,
      "followup",
      { conversation_id: id, requested: true, after_message_id: last.id },
      `requested-followup:${last.id}`,
      new Date(date),
    );
    return { deferred: analysis.defer_until };
  }
  return draftMessage(db, task, memory.conversation, "reply");
}
export async function followup(
  db: Store,
  task: Task,
  id: string,
  afterId: string,
  requested = false,
) {
  const memory = await conversationMemory(db, id);
  const cfg = await settings(db);
  if (cfg.mode === "production" && !prospectEmailAllowed("followup", memory.contact?.lawful_basis, memory.conversation.last_inbound_at)) {
    await stopConversation(db, id, "Unsolicited follow-up blocked; no documented opt-in");
    return { skipped: "Prospect has not opted in" };
  }
  if (
    memory.conversation.paused ||
    memory.conversation.followup_count >= cfg.max_followups ||
    ["lost", "unsubscribed", "closed", "meeting_booked"].includes(
      memory.lead.status,
    )
  )
    return { skipped: "Follow-up stopped" };
  const anchor = memory.messages.find((m) => m.id === afterId);
  if (!anchor) throw new PermanentError("Follow-up anchor missing");
  if (
    !requested &&
    (anchor.status !== "delivered" ||
      memory.messages.some(
        (m) => m.direction === "inbound" && m.created_at > anchor.created_at,
      ))
  )
    return { skipped: "Delivery unconfirmed or prospect replied" };
  const latest = memory.messages.at(-1);
  if (requested && latest?.id !== afterId)
    return { skipped: "Conversation changed after requested delay" };
  const result = await draftMessage(
    db,
    task,
    memory.conversation,
    "followup",
    requested
      ? "The prospect asked to reconnect now. Acknowledge their earlier request."
      : "Use the prior conversation and add a relevant question; do not repeat the previous email.",
  );
  if ("message_id" in result)
    checked(
      await db
        .from("bd_conversations")
        .update({ followup_count: memory.conversation.followup_count + 1 })
        .eq("id", id),
    );
  checked(
    await db
      .from("bd_followups")
      .update({ status: "done" })
      .eq("after_message_id", afterId),
  );
  return result;
}
