"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireAdminSession, requireArenaSession } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { ARENA_CURRENCIES, ARENA_STATUSES } from "./types";

export type ArenaActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
  friendEmail?: string;
};

const addIncomeSchema = z.object({
  title: z.string().trim().min(2, "Enter a short title for this income stream").max(120),
  stream_type: z.string().trim().min(2, "Choose a stream category").max(60),
  amount: z.coerce
    .number()
    .finite()
    .positive("Amount must be greater than 0")
    .max(999_999_999_999, "Amount is too large"),
  currency: z.enum(ARENA_CURRENCIES),
  earned_at: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid date"),
  notes: z.string().trim().max(400).optional().default(""),
});

const updateProfileSchema = z.object({
  display_name: z.string().trim().min(1, "Name is required").max(50),
  status: z.enum(ARENA_STATUSES),
  status_note: z.string().trim().max(140).optional().default(""),
  yearly_goal: z.coerce.number().finite().min(0).max(999_999_999_999),
  currency: z.enum(ARENA_CURRENCIES),
});

const friendAccountSchema = z.object({
  display_name: z.string().trim().min(1, "Friend's name is required").max(50),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100),
});

export async function addIncomeEntry(
  formData: FormData,
): Promise<ArenaActionResult> {
  const { user } = await requireArenaSession();
  const parsed = addIncomeSchema.safeParse({
    title: formData.get("title"),
    stream_type: formData.get("stream_type"),
    amount: formData.get("amount"),
    currency: formData.get("currency"),
    earned_at: formData.get("earned_at"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid income entry.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("arena_incomes").insert({
    user_id: user.id,
    title: parsed.data.title,
    stream_type: parsed.data.stream_type,
    amount: parsed.data.amount,
    currency: parsed.data.currency,
    earned_at: parsed.data.earned_at,
    notes: parsed.data.notes || null,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/arena");
  return { ok: true, message: "Income stream logged." };
}

export async function deleteIncomeEntry(id: string): Promise<ArenaActionResult> {
  const { user } = await requireArenaSession();
  if (!id) return { ok: false, error: "Missing entry ID." };

  const supabase = await createClient();
  // Strictly scoped to user.id in both app code AND Postgres RLS
  const { error } = await supabase
    .from("arena_incomes")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/arena");
  return { ok: true, message: "Entry removed." };
}

export async function updateMyArenaProfile(
  formData: FormData,
): Promise<ArenaActionResult> {
  const { user } = await requireArenaSession();
  const parsed = updateProfileSchema.safeParse({
    display_name: formData.get("display_name"),
    status: formData.get("status"),
    status_note: formData.get("status_note") ?? "",
    yearly_goal: formData.get("yearly_goal") || 0,
    currency: formData.get("currency"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid profile update.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("arena_profiles")
    .update({
      display_name: parsed.data.display_name,
      status: parsed.data.status,
      status_note: parsed.data.status_note || null,
      yearly_goal: parsed.data.yearly_goal,
      currency: parsed.data.currency,
    })
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/arena");
  return { ok: true, message: "Status & target updated." };
}

/**
 * Owner-only action: creates or updates the friend's restricted login.
 * The friend account is tagged with server-only `app_metadata.role = "arena_member"`,
 * locking them exclusively to `/arena` with zero access to `/admin/**`.
 */
export async function createOrUpdateFriendAccount(
  formData: FormData,
): Promise<ArenaActionResult> {
  await requireAdminSession();

  const parsed = friendAccountSchema.safeParse({
    display_name: formData.get("display_name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid friend account details.",
    };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return {
      ok: false,
      error: "Server Supabase secret key is not configured.",
    };
  }

  const adminClient = createAdminClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: userList, error: listErr } =
    await adminClient.auth.admin.listUsers();
  if (listErr) {
    return { ok: false, error: listErr.message };
  }

  const existing = userList.users.find(
    (u) => u.email?.toLowerCase() === parsed.data.email,
  );

  // Never allow accidentally downgrading the owner's own admin account
  if (existing && existing.app_metadata?.role !== "arena_member") {
    return {
      ok: false,
      error:
        "That email already belongs to an admin account. Use your friend's separate email address.",
    };
  }

  let friendUserId: string;
  if (existing) {
    const { data: updated, error: updateErr } =
      await adminClient.auth.admin.updateUserById(existing.id, {
        password: parsed.data.password,
        email_confirm: true,
        app_metadata: { ...existing.app_metadata, role: "arena_member" },
      });
    if (updateErr || !updated.user) {
      return {
        ok: false,
        error: updateErr?.message ?? "Failed to update friend account.",
      };
    }
    friendUserId = updated.user.id;
  } else {
    const { data: created, error: createErr } =
      await adminClient.auth.admin.createUser({
        email: parsed.data.email,
        password: parsed.data.password,
        email_confirm: true,
        app_metadata: { role: "arena_member" },
      });
    if (createErr || !created.user) {
      return {
        ok: false,
        error: createErr?.message ?? "Failed to create friend account.",
      };
    }
    friendUserId = created.user.id;
  }

  const { error: profileErr } = await adminClient
    .from("arena_profiles")
    .upsert(
      {
        user_id: friendUserId,
        display_name: parsed.data.display_name,
        role: "rival",
        status: "active",
        currency: "NGN",
        accent_color: "#7dd3fc",
      },
      { onConflict: "user_id" },
    );

  if (profileErr) {
    return { ok: false, error: profileErr.message };
  }

  revalidatePath("/arena");
  return {
    ok: true,
    friendEmail: parsed.data.email,
    message: existing
      ? `Updated ${parsed.data.display_name}'s login (${parsed.data.email}).`
      : `Created ${parsed.data.display_name}'s restricted Arena login (${parsed.data.email}).`,
  };
}

export async function arenaSignOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/arena/login");
}
