import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Checks server-controlled `app_metadata.role` (never user-editable `user_metadata`).
 * Friend accounts invited to the Income Arena are tagged with `role: "arena_member"`
 * and are strictly barred from every portfolio/admin page and server action.
 */
export function isArenaMember(user: User | null | undefined): boolean {
  return user?.app_metadata?.role === "arena_member";
}

// The actual security boundary for /admin. proxy.ts only does an optimistic
// redirect; every admin page/server action must call this (directly or via
// app/admin/layout.tsx) before touching Supabase with write intent.
export const requireAdminSession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  if (isArenaMember(user)) {
    redirect("/arena");
  }

  return user;
});

// Security boundary for /arena — allows both the portfolio owner and invited
// arena_member friend accounts, returning `isOwner` for owner-only controls.
export const requireArenaSession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/arena/login");
  }

  return {
    user,
    isOwner: !isArenaMember(user),
  };
});
