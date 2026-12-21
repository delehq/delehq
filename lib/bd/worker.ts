import { z } from "zod";
import { checked, enqueue, settings, notify, type Store } from "./store";
import { DeferredError, PermanentError, retryDelay } from "./config";
import { discover, researchLead, qualify } from "./discovery";
import {
  outreach,
  deliver,
  processInbox,
  InboxEvent,
  reply,
  followup,
} from "./conversations";
import { coordinateMeeting, syncCalendar } from "./meetings";
import { pollInbox } from "./google";
import { productionEnabled, sendEmail, fromAddress, messageId } from "./email";
import type { Task, Message } from "./types";
import type { Json } from "@/types/database.types";

const Identifier = z.string().uuid();
function payloadId(task: Task, key: string) {
  return Identifier.parse((task.payload as Record<string, Json>)[key]);
}
async function sendNotification(db: Store, task: Task) {
  const id = payloadId(task, "notification_id");
  const row = checked(
    await db.from("bd_notifications").select().eq("id", id).single(),
  );
  if (row.emailed_at) return { skipped: "Already notified" };
  const cfg = await settings(db);
  if (
    cfg.mode !== "production" ||
    !productionEnabled() ||
    !process.env.BD_OWNER_EMAIL
  )
    return { in_app: true, email: "disabled" };
  // Owner notifications are independent of prospect consent, but remain environment-gated.
  // Mark before calling a non-idempotent transport: avoid a duplicate notification on crash.
  if (!checked(await db.rpc("bd_reserve_notification", { p_id: id })))
    throw new DeferredError(
      "Owner notification awaits sending capacity",
      3600000,
    );
  const msg = {
    id,
    sender: fromAddress(),
    recipient: z.email().parse(process.env.BD_OWNER_EMAIL),
    subject: `DeleDev: ${row.title}`.slice(0, 180),
    body: `${row.detail}\n\n${process.env.NEXT_PUBLIC_SITE_URL}/admin/business-development?view=meetings`,
    internet_message_id: messageId(id),
    in_reply_to: null,
  } as Message;
  try {
    await sendEmail(msg, cfg.sender_identity);
  } catch {
    throw new PermanentError(
      "Owner notification delivery uncertain; in-app notification remains available. No automatic resend.",
    );
  }
  return { notified: true };
}
export async function executeTask(db: Store, task: Task): Promise<unknown> {
  switch (task.kind) {
    case "discover":
      return discover(db, payloadId(task, "source_id"), task);
    case "research":
      return researchLead(db, task, payloadId(task, "opportunity_id"));
    case "qualify":
      return qualify(db, payloadId(task, "opportunity_id"));
    case "outreach":
      return outreach(db, task, payloadId(task, "opportunity_id"));
    case "send":
      return deliver(db, payloadId(task, "message_id"));
    case "inbox":
      return processInbox(db, InboxEvent.parse(task.payload));
    case "reply":
      return reply(db, task, payloadId(task, "conversation_id"));
    case "followup":
      return followup(
        db,
        task,
        payloadId(task, "conversation_id"),
        payloadId(task, "after_message_id"),
        (task.payload as { requested?: boolean }).requested === true,
      );
    case "meeting":
      return coordinateMeeting(db, task, payloadId(task, "conversation_id"));
    case "calendar_sync":
      return syncCalendar(db);
    case "inbox_poll":
      return pollInbox(
        db,
        (task.payload as { page_token?: string }).page_token,
      );
    case "notify":
      return sendNotification(db, task);
  }
}
export async function workerTick(
  db: Store,
  workerId: string,
  maxTasks = 1,
  execute = executeTask,
  maxDurationMs?: number,
) {
  const tickStarted = Date.now();
  checked(
    await db.from("bd_workers").upsert({
      id: workerId,
      heartbeat_at: new Date().toISOString(),
      version: "1",
    }),
  );
  checked(await db.rpc("bd_schedule", {}));
  const cfg = await settings(db);
  if (cfg.paused || cfg.emergency_stop) return { processed: 0, paused: true };
  const bucket = Math.floor(Date.now() / 300000);
  if (process.env.BD_GOOGLE_REFRESH_TOKEN) {
    const existingPoll = checked(
      await db
        .from("bd_tasks")
        .select("id")
        .eq("kind", "inbox_poll")
        .in("status", ["pending", "running"])
        .limit(1),
    );
    if (!existingPoll.length)
      await enqueue(db, "inbox_poll", {}, `inbox-poll:${bucket}`, new Date(), 10);
  }
  if (process.env.BD_CALENDAR_ID) {
    const existingSync = checked(
      await db
        .from("bd_tasks")
        .select("id")
        .eq("kind", "calendar_sync")
        .in("status", ["pending", "running"])
        .limit(1),
    );
    if (!existingSync.length)
      await enqueue(db, "calendar_sync", {}, `calendar-sync:${bucket}`);
  }
  let processed = 0;
  for (let n = 0; n < Math.min(10, Math.max(1, maxTasks)); n++) {
    if (
      maxDurationMs &&
      processed > 0 &&
      Date.now() - tickStarted >= maxDurationMs
    )
      break;
    const task = checked(await db.rpc("bd_claim_task", {}))?.[0];
    if (!task) break;
    const started = Date.now();
    try {
      const result = await execute(db, task);
      const updated = checked(
        await db
          .from("bd_tasks")
          .update({
            status: "succeeded",
            completed_at: new Date().toISOString(),
            result: JSON.parse(JSON.stringify(result ?? {})),
            locked_until: null,
            last_error: null,
          })
          .eq("id", task.id)
          .eq("lease_token", task.lease_token!)
          .eq("status", "running")
          .select("id"),
      );
      if (!updated.length)
        throw new PermanentError("Worker lost its lease before completion");
      checked(
        await db.from("bd_executions").insert({
          task_id: task.id,
          lease_token: task.lease_token!,
          status: "succeeded",
          duration_ms: Date.now() - started,
        }),
      );
    } catch (error) {
      const deferred = error instanceof DeferredError;
      const permanent =
        error instanceof PermanentError || error instanceof z.ZodError;
      const dead =
        permanent || (!deferred && task.attempts >= task.max_attempts);
      // Do not persist raw provider/SMTP exceptions: these can include credentials or email bodies.
      const detail =
        error instanceof DeferredError || error instanceof PermanentError
          ? error.message
          : error instanceof z.ZodError
            ? "Task input or external data failed validation"
            : "Execution failed; inspect structured execution/provider health records";
      checked(
        await db
          .from("bd_tasks")
          .update({
            status: dead ? "dead" : "retry",
            attempts: deferred ? Math.max(0, task.attempts - 1) : task.attempts,
            run_after: new Date(
              Date.now() +
                (deferred ? error.delayMs : retryDelay(task.attempts)),
            ).toISOString(),
            last_error: detail,
            locked_until: null,
            lease_token: null,
          })
          .eq("id", task.id)
          .eq("lease_token", task.lease_token!)
          .eq("status", "running"),
      );
      checked(
        await db.from("bd_executions").insert({
          task_id: task.id,
          lease_token: task.lease_token!,
          status: dead ? "dead" : deferred ? "deferred" : "retry",
          detail,
          duration_ms: Date.now() - started,
        }),
      );
      if (task.kind === "discover") {
        const sourceId = (task.payload as { source_id?: string }).source_id;
        if (sourceId)
          checked(
            await db
              .from("bd_sources")
              .update({ last_error: detail })
              .eq("id", sourceId),
          );
      }
      if (dead && task.kind !== "notify")
        await notify(
          db,
          "agent_failure",
          `Agent needs attention: ${task.kind}`,
          `${detail}. Task ${task.id}.`,
          `dead:${task.id}`,
        );
    }
    processed++;
    checked(
      await db.from("bd_workers").upsert({
        id: workerId,
        heartbeat_at: new Date().toISOString(),
        version: "1",
      }),
    );
  }
  return { processed, paused: false };
}
