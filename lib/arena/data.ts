import "server-only";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type {
  ArenaCurrency,
  ArenaIncome,
  ArenaProfile,
  ArenaSnapshot,
  ArenaStatus,
} from "./types";

function getServiceRoleClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createAdminClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function isMissingTableError(message: string | undefined): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return (
    lower.includes("does not exist") ||
    lower.includes("could not find the table") ||
    lower.includes("schema cache")
  );
}

export async function getArenaSnapshot(
  selectedYear: number,
  currentUserId: string,
  isOwner: boolean,
): Promise<ArenaSnapshot> {
  const supabase = await createClient();
  const currentYear = new Date().getFullYear();

  const { data: rawProfiles, error: profileErr } = await supabase
    .from("arena_profiles")
    .select("*")
    .order("role", { ascending: true });

  if (profileErr) {
    if (isMissingTableError(profileErr.message)) {
      return {
        setupRequired: true,
        setupError:
          "Run supabase/migrations/0012_income_arena.sql in your Supabase SQL Editor to activate the Income Arena tables.",
        year: selectedYear,
        availableYears: [currentYear],
        currentUserId,
        isOwner,
        profiles: [],
        incomes: [],
        friendEmail: null,
      };
    }
    throw new Error(`Failed to load arena profiles: ${profileErr.message}`);
  }

  let profiles = (rawProfiles ?? []).map((p) => ({
    user_id: String(p.user_id),
    display_name: String(p.display_name),
    role: (p.role === "owner" ? "owner" : "rival") as "owner" | "rival",
    status: (p.status as ArenaStatus) ?? "active",
    status_note: p.status_note ? String(p.status_note) : null,
    yearly_goal: Number(p.yearly_goal ?? 0),
    currency: (p.currency as ArenaCurrency) ?? "NGN",
    accent_color: String(p.accent_color ?? "#d6dce6"),
    updated_at: String(p.updated_at),
  })) satisfies ArenaProfile[];

  // Auto-create the signed-in user's arena profile on first visit so both John and Sam can start immediately
  if (!profiles.some((p) => p.user_id === currentUserId)) {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    const defaultName = isOwner
      ? "Ayodele"
      : String(
          authUser?.app_metadata?.display_name ??
            authUser?.email?.split("@")[0] ??
            "Friend",
        );

    const { data: inserted } = await supabase
      .from("arena_profiles")
      .insert({
        user_id: currentUserId,
        display_name: defaultName,
        role: isOwner ? "owner" : "rival",
        status: "active",
        yearly_goal: 0,
        currency: "NGN",
        accent_color: isOwner ? "#d6dce6" : "#7dd3fc",
      })
      .select("*")
      .maybeSingle();

    if (inserted) {
      const normalized: ArenaProfile = {
        user_id: String(inserted.user_id),
        display_name: String(inserted.display_name),
        role: inserted.role === "owner" ? "owner" : "rival",
        status: (inserted.status as ArenaStatus) ?? "active",
        status_note: inserted.status_note ? String(inserted.status_note) : null,
        yearly_goal: Number(inserted.yearly_goal ?? 0),
        currency: (inserted.currency as ArenaCurrency) ?? "NGN",
        accent_color: String(inserted.accent_color ?? "#d6dce6"),
        updated_at: String(inserted.updated_at),
      };
      profiles = isOwner ? [normalized, ...profiles] : [...profiles, normalized];
    }
  }

  const startDate = `${selectedYear}-01-01`;
  const endDate = `${selectedYear}-12-31`;

  const [{ data: rawIncomes }, { data: yearRows }] = await Promise.all([
    supabase
      .from("arena_incomes")
      .select("*")
      .gte("earned_at", startDate)
      .lte("earned_at", endDate)
      .order("earned_at", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("arena_incomes").select("earned_at"),
  ]);

  const incomes: ArenaIncome[] = (rawIncomes ?? []).map((row) => ({
    id: String(row.id),
    user_id: String(row.user_id),
    title: String(row.title),
    stream_type: String(row.stream_type),
    amount: Number(row.amount),
    currency: (row.currency as ArenaCurrency) ?? "NGN",
    earned_at: String(row.earned_at),
    notes: row.notes ? String(row.notes) : null,
    created_at: String(row.created_at),
  }));

  const yearSet = new Set<number>([currentYear, selectedYear]);
  for (const r of yearRows ?? []) {
    const parsed = Number(String(r.earned_at ?? "").slice(0, 4));
    if (Number.isInteger(parsed) && parsed >= 2020 && parsed <= 2100) {
      yearSet.add(parsed);
    }
  }
  const availableYears = Array.from(yearSet).sort((a, b) => b - a);

  // If owner, look up the enrolled rival's email so John can see/manage their login
  let friendEmail: string | null = null;
  if (isOwner) {
    const rival = profiles.find((p) => p.role === "rival");
    const adminClient = getServiceRoleClient();
    if (rival && adminClient) {
      try {
        const { data } = await adminClient.auth.admin.getUserById(rival.user_id);
        friendEmail = data?.user?.email ?? null;
      } catch {
        friendEmail = null;
      }
    }
  }

  return {
    setupRequired: false,
    year: selectedYear,
    availableYears,
    currentUserId,
    isOwner,
    profiles,
    incomes,
    friendEmail,
  };
}
