import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Store } from "./store";

export class AccessError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function requireBdRole(
  roles: string[] = ["owner", "operator", "viewer"],
) {
  const session = await createClient();
  const {
    data: { user },
  } = await session.auth.getUser();
  if (!user) throw new AccessError("Sign in to the admin panel", 401);
  const db = session as unknown as Store;
  const { data, error } = await db
    .from("bd_members")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error)
    throw new AccessError(
      "Business Development database setup is required. Apply migration 0011 and grant the owner role as described in the runbook.",
      503,
    );
  if (!data || !roles.includes(data.role))
    throw new AccessError(
      "An explicit Business Development role is required. Ask the owner to grant access.",
      403,
    );
  return { user, role: data.role, db };
}
