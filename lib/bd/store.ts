import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Json } from "@/types/database.types";
import type { BdDatabase, TaskKind } from "./types";
import { SettingsSchema, TASK_AGENTS } from "./config";

export type Store = SupabaseClient<BdDatabase>;
export function serviceStore(): Store {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key)
    throw new Error(
      "Business development requires Supabase URL and server secret",
    );
  return createClient<BdDatabase>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
export function checked<T>(result: {
  data: T;
  error: { message: string; code?: string } | null;
}): NonNullable<T> {
  if (result.error)
    throw new Error(
      `Database operation failed (${result.error.code ?? "unknown"}): ${result.error.message}`,
    );
  return result.data!;
}
export async function settings(db: Store) {
  return SettingsSchema.parse(
    checked(
      await db.from("bd_settings").select("config").eq("id", true).single(),
    ).config,
  );
}
export async function enqueue(
  db: Store,
  kind: TaskKind,
  payload: Json,
  key: string,
  at = new Date(),
  priority = 0,
) {
  return checked(
    await db.rpc("bd_enqueue", {
      p_agent: TASK_AGENTS[kind],
      p_kind: kind,
      p_payload: payload,
      p_dedupe: key,
      p_run_after: at.toISOString(),
      p_priority: priority,
    }),
  );
}
export async function audit(
  db: Store,
  actor: string,
  action: string,
  entityId?: string,
  detail: Json = {},
) {
  checked(
    await db
      .from("bd_audit")
      .insert({ actor, action, entity_id: entityId, detail }),
  );
}
export async function notify(
  db: Store,
  category: string,
  title: string,
  detail: string,
  key: string,
  conversationId?: string,
) {
  const row = checked(
    await db
      .from("bd_notifications")
      .upsert(
        {
          category,
          title,
          detail,
          dedupe_key: key,
          conversation_id: conversationId,
        },
        { onConflict: "dedupe_key", ignoreDuplicates: true },
      )
      .select("id"),
  );
  if (row?.[0])
    await enqueue(
      db,
      "notify",
      { notification_id: row[0].id },
      `notify:${row[0].id}`,
      new Date(),
      20,
    );
}
export async function stopConversation(
  db: Store,
  id: string,
  reason: string,
  suppress = false,
) {
  checked(
    await db.rpc("bd_stop_conversation", {
      p_conversation: id,
      p_reason: reason,
      p_suppress: suppress,
    }),
  );
}
