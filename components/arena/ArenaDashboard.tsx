"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  LogOut,
  PauseCircle,
  PlayCircle,
  Plus,
  StopCircle,
  Trash2,
  Trophy,
  UserPlus,
} from "lucide-react";
import {
  addIncomeEntry,
  arenaSignOut,
  createOrUpdateFriendAccount,
  deleteIncomeEntry,
  updateMyArenaProfile,
} from "@/lib/arena/actions";
import {
  ARENA_CURRENCIES,
  ARENA_STATUSES,
  ARENA_STREAM_TYPES,
  MONTH_LABELS,
  formatArenaMoney,
  type ArenaCurrency,
  type ArenaProfile,
  type ArenaSnapshot,
  type ArenaStatus,
} from "@/lib/arena/types";
import { cn } from "@/lib/utils";

type PlayerStats = {
  profile: ArenaProfile;
  total: number;
  count: number;
  average: number;
  biggest: number;
  monthly: number[];
  byStream: Array<{ stream: string; total: number; count: number }>;
};

function StatusBadge({ status }: { status: ArenaStatus }) {
  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/30 bg-emerald-500/12 px-2.5 py-0.5 font-mono-code text-[10px] font-semibold tracking-[0.06em] text-emerald-300 uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        Active
      </span>
    );
  }
  if (status === "paused") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/30 bg-amber-500/12 px-2.5 py-0.5 font-mono-code text-[10px] font-semibold tracking-[0.06em] text-amber-300 uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        Paused
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-rose-400/30 bg-rose-500/12 px-2.5 py-0.5 font-mono-code text-[10px] font-semibold tracking-[0.06em] text-rose-300 uppercase">
      <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
      Stopped
    </span>
  );
}

export function ArenaDashboard({ snapshot }: { snapshot: ArenaSnapshot }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const myProfile = snapshot.profiles.find(
    (p) => p.user_id === snapshot.currentUserId,
  );
  const ownerProfile = snapshot.profiles.find((p) => p.role === "owner");
  const rivalProfile = snapshot.profiles.find((p) => p.role === "rival");

  const defaultCurrency: ArenaCurrency = myProfile?.currency ?? "NGN";
  const [activeCurrency, setActiveCurrency] =
    useState<ArenaCurrency>(defaultCurrency);

  // Filters for activity feed
  const [playerFilter, setPlayerFilter] = useState<"all" | string>("all");
  const [streamFilter, setStreamFilter] = useState<string>("all");
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  // Feedback banners
  const [incomeFeedback, setIncomeFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [friendFeedback, setFriendFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [copiedLoginUrl, setCopiedLoginUrl] = useState(false);

  // Controlled status toggle for current user
  const [myStatus, setMyStatus] = useState<ArenaStatus>(
    myProfile?.status ?? "active",
  );

  // Compute currency-filtered entries & player stats
  const currencyIncomes = useMemo(
    () => snapshot.incomes.filter((i) => i.currency === activeCurrency),
    [snapshot.incomes, activeCurrency],
  );

  const computeStats = (profile: ArenaProfile | undefined): PlayerStats | null => {
    if (!profile) return null;
    const rows = currencyIncomes.filter((i) => i.user_id === profile.user_id);
    const total = rows.reduce((sum, r) => sum + r.amount, 0);
    const count = rows.length;
    const average = count > 0 ? total / count : 0;
    const biggest = rows.reduce((max, r) => Math.max(max, r.amount), 0);

    const monthly = Array.from({ length: 12 }, () => 0);
    const streamMap = new Map<string, { total: number; count: number }>();

    for (const row of rows) {
      const m = Number(row.earned_at.slice(5, 7)) - 1;
      if (m >= 0 && m < 12) monthly[m] += row.amount;
      const cur = streamMap.get(row.stream_type) ?? { total: 0, count: 0 };
      cur.total += row.amount;
      cur.count += 1;
      streamMap.set(row.stream_type, cur);
    }

    const byStream = Array.from(streamMap.entries())
      .map(([stream, v]) => ({ stream, total: v.total, count: v.count }))
      .sort((a, b) => b.total - a.total);

    return { profile, total, count, average, biggest, monthly, byStream };
  };

  const ownerStats = useMemo(
    () => computeStats(ownerProfile),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ownerProfile, currencyIncomes],
  );
  const rivalStats = useMemo(
    () => computeStats(rivalProfile),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rivalProfile, currencyIncomes],
  );

  const maxMonthlyVal = useMemo(() => {
    let max = 0;
    for (let i = 0; i < 12; i++) {
      max = Math.max(
        max,
        ownerStats?.monthly[i] ?? 0,
        rivalStats?.monthly[i] ?? 0,
      );
    }
    return max;
  }, [ownerStats, rivalStats]);

  // Filtered activity rows (across active currency)
  const filteredEntries = useMemo(() => {
    return currencyIncomes.filter((entry) => {
      if (playerFilter !== "all" && entry.user_id !== playerFilter) return false;
      if (streamFilter !== "all" && entry.stream_type !== streamFilter) {
        return false;
      }
      return true;
    });
  }, [currencyIncomes, playerFilter, streamFilter]);

  const ownerTotal = ownerStats?.total ?? 0;
  const rivalTotal = rivalStats?.total ?? 0;
  const gap = Math.abs(ownerTotal - rivalTotal);
  const leaderId =
    ownerTotal === rivalTotal
      ? null
      : ownerTotal > rivalTotal
        ? ownerProfile?.user_id ?? null
        : rivalProfile?.user_id ?? null;

  const leaderName =
    leaderId && leaderId === ownerProfile?.user_id
      ? ownerProfile.display_name
      : leaderId && leaderId === rivalProfile?.user_id
        ? rivalProfile.display_name
        : null;

  const todayIso = new Date().toISOString().slice(0, 10);

  if (snapshot.setupRequired) {
    return (
      <div className="mx-auto max-w-[780px] px-5 py-16">
        <div className="rounded-2xl border border-amber-400/30 bg-[#15171c] p-8">
          <p className="font-mono-code text-[11px] tracking-[0.14em] text-amber-300 uppercase">
            ONE-TIME DATABASE SETUP REQUIRED
          </p>
          <h1 className="mt-3 font-geist text-[26px] font-semibold text-white">
            Activate Income Arena in Supabase
          </h1>
          <p className="mt-3 text-[14px] leading-[1.65] text-white/70">
            {snapshot.setupError}
          </p>
          <div className="mt-5 rounded-xl border border-white/10 bg-[#0d0e11] p-4 font-mono-code text-[12px] text-[#d6dce6]">
            File to run: supabase/migrations/0012_income_arena.sql
          </div>
          {snapshot.isOwner && (
            <Link
              href="/admin"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#d6dce6] px-4 py-2 text-[13px] font-semibold text-[#0d0e11] hover:bg-white"
            >
              <ArrowLeft size={14} />
              <span>Back to Admin</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  function handleAddIncome(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setIncomeFeedback(null);
    startTransition(async () => {
      const res = await addIncomeEntry(formData);
      if (res.ok) {
        form.reset();
        setIncomeFeedback({ type: "ok", text: res.message ?? "Saved." });
        router.refresh();
      } else {
        setIncomeFeedback({
          type: "err",
          text: res.error ?? "Failed to log income.",
        });
      }
    });
  }

  function handleDeleteIncome(id: string) {
    if (!confirm("Delete this income entry?")) return;
    startTransition(async () => {
      const res = await deleteIncomeEntry(id);
      if (res.ok) {
        router.refresh();
      } else {
        setIncomeFeedback({
          type: "err",
          text: res.error ?? "Could not delete entry.",
        });
      }
    });
  }

  function handleUpdateProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("status", myStatus);
    setProfileFeedback(null);
    startTransition(async () => {
      const res = await updateMyArenaProfile(formData);
      if (res.ok) {
        setProfileFeedback({ type: "ok", text: res.message ?? "Updated." });
        router.refresh();
      } else {
        setProfileFeedback({
          type: "err",
          text: res.error ?? "Update failed.",
        });
      }
    });
  }

  function handleSaveFriend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setFriendFeedback(null);
    startTransition(async () => {
      const res = await createOrUpdateFriendAccount(formData);
      if (res.ok) {
        setFriendFeedback({
          type: "ok",
          text: res.message ?? "Friend login saved.",
        });
        router.refresh();
      } else {
        setFriendFeedback({
          type: "err",
          text: res.error ?? "Could not save friend login.",
        });
      }
    });
  }

  function handleCopyLoginUrl() {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/arena/login`
        : "https://www.deledev.com/arena/login";
    navigator.clipboard?.writeText(url);
    setCopiedLoginUrl(true);
    setTimeout(() => setCopiedLoginUrl(false), 2000);
  }

  const profileById = new Map(snapshot.profiles.map((p) => [p.user_id, p]));

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-6 tablet:px-8 tablet:py-9">
      {/* Top Command Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 tablet:flex-row tablet:items-center">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#d6dce6]/25 bg-[#1c2028] text-[#d6dce6]">
            <Trophy size={20} aria-hidden="true" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-geist text-[24px] leading-tight font-semibold tracking-[-0.03em] text-white tablet:text-[28px]">
                Income Arena
              </h1>
              <span className="rounded-md border border-white/12 bg-[#1c2028] px-2 py-0.5 font-mono-code text-[10px] tracking-[0.08em] text-[#d6dce6] uppercase">
                {snapshot.year}
              </span>
            </div>
            <p className="text-[13px] text-white/55">
              Head-to-head extra income tracker · gigs, side streams &amp; wins
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Year Switcher */}
          <select
            aria-label="Select year"
            value={snapshot.year}
            onChange={(e) => router.push(`/arena?year=${e.target.value}`)}
            className="h-9 cursor-pointer rounded-lg border border-white/14 bg-[#15171c] px-3 font-mono-code text-[12px] text-white focus:border-[#d6dce6] focus:outline-none"
          >
            {snapshot.availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          {/* Currency View Switcher */}
          <div className="inline-flex rounded-lg border border-white/12 bg-[#15171c] p-0.5">
            {ARENA_CURRENCIES.map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setActiveCurrency(cur)}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 font-mono-code text-[11px] font-semibold transition-colors",
                  activeCurrency === cur
                    ? "bg-[#d6dce6] text-[#0d0e11]"
                    : "text-white/60 hover:text-white",
                )}
              >
                {cur}
              </button>
            ))}
          </div>

          {/* Back to Admin — strictly visible ONLY to John (owner) */}
          {snapshot.isOwner && (
            <Link
              href="/admin"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/14 bg-[#1c2028] px-3.5 text-[12px] font-medium text-white transition-colors hover:border-white/30"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Admin</span>
            </Link>
          )}

          <form action={arenaSignOut}>
            <button
              type="submit"
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-[#15171c] px-3.5 text-[12px] font-medium text-white/75 transition-colors hover:border-rose-400/40 hover:text-rose-300"
            >
              <LogOut size={14} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </header>

      {/* Race Leader Banner */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#15171c] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <Crown size={16} className="text-[#d6dce6]" aria-hidden="true" />
          <p className="text-[14px] font-medium text-white">
            {!rivalProfile ? (
              <span>
                Waiting for your friend to join — create their restricted login
                below to kick off the {snapshot.year} race.
              </span>
            ) : leaderName ? (
              <>
                <span className="text-[#d6dce6]">{leaderName}</span> is leading{" "}
                {snapshot.year} by{" "}
                <span className="font-mono-code font-semibold text-white tabular-nums">
                  +{formatArenaMoney(gap, activeCurrency)}
                </span>
              </>
            ) : (
              <span>
                Dead heat in {snapshot.year} — both players are tied at{" "}
                <span className="font-mono-code font-semibold tabular-nums">
                  {formatArenaMoney(ownerTotal, activeCurrency)}
                </span>
              </span>
            )}
          </p>
        </div>
        <span className="font-mono-code text-[11px] tracking-[0.06em] text-white/50 uppercase tabular-nums">
          Combined {snapshot.year}:{" "}
          <strong className="text-white">
            {formatArenaMoney(ownerTotal + rivalTotal, activeCurrency)}
          </strong>
        </span>
      </div>

      {/* Head-to-Head Competitor Scoreboard */}
      <section className="mt-6 grid grid-cols-1 gap-4 tablet:grid-cols-2">
        {[ownerStats, rivalStats].map((stats, idx) => {
          const isOwnerCard = idx === 0;
          if (!stats) {
            return (
              <div
                key="empty-rival"
                className="flex min-h-[210px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/16 bg-[#15171c]/60 p-6 text-center"
              >
                <UserPlus
                  size={24}
                  className="text-white/40"
                  aria-hidden="true"
                />
                <p className="mt-3 font-geist text-[17px] font-medium text-white">
                  Competitor 2 Slot Open
                </p>
                <p className="mt-1 max-w-[36ch] text-[13px] text-white/55">
                  Use the Friend Login panel below to create your friend&apos;s
                  private credentials for this page.
                </p>
              </div>
            );
          }

          const isMe = stats.profile.user_id === snapshot.currentUserId;
          const isLeading = leaderId === stats.profile.user_id;
          const goalPct =
            stats.profile.yearly_goal > 0
              ? Math.min(
                  100,
                  Math.round((stats.total / stats.profile.yearly_goal) * 100),
                )
              : null;

          return (
            <div
              key={stats.profile.user_id}
              className={cn(
                "relative overflow-hidden rounded-2xl border bg-[#15171c] p-6",
                isLeading
                  ? "border-[#d6dce6]/40"
                  : "border-white/10",
              )}
            >
              {/* Subtle top accent hairline */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{
                  backgroundColor: isOwnerCard ? "#d6dce6" : "#7dd3fc",
                }}
              />

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: isOwnerCard ? "#d6dce6" : "#7dd3fc",
                      }}
                    />
                    <h2 className="font-geist text-[20px] font-semibold text-white">
                      {stats.profile.display_name}
                    </h2>
                    {isMe && (
                      <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono-code text-[10px] text-white/75 uppercase">
                        You
                      </span>
                    )}
                    {isLeading && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#d6dce6] px-2 py-0.5 font-mono-code text-[10px] font-semibold text-[#0d0e11] uppercase">
                        <Crown size={10} />
                        Leader
                      </span>
                    )}
                  </div>
                  {stats.profile.status_note && (
                    <p className="mt-1 text-[12px] text-white/55">
                      “{stats.profile.status_note}”
                    </p>
                  )}
                </div>

                <StatusBadge status={stats.profile.status} />
              </div>

              <div className="mt-5">
                <p className="font-mono-code text-[10px] tracking-[0.12em] text-white/45 uppercase">
                  EXTRA INCOME ({snapshot.year} · {activeCurrency})
                </p>
                <p className="mt-1 font-geist text-[clamp(30px,3.6vw,44px)] leading-none font-semibold tracking-[-0.03em] text-white tabular-nums">
                  {formatArenaMoney(stats.total, activeCurrency)}
                </p>
              </div>

              {/* Yearly Goal Progress */}
              {goalPct !== null && (
                <div className="mt-4">
                  <div className="flex items-center justify-between font-mono-code text-[11px] text-white/55 tabular-nums">
                    <span>
                      Target:{" "}
                      {formatArenaMoney(
                        stats.profile.yearly_goal,
                        activeCurrency,
                      )}
                    </span>
                    <span className="text-white">{goalPct}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${goalPct}%`,
                        backgroundColor: isOwnerCard ? "#d6dce6" : "#7dd3fc",
                      }}
                    />
                  </div>
                </div>
              )}

              {/* 3 Compact Telemetry Stats */}
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
                <div>
                  <p className="font-mono-code text-[10px] text-white/45 uppercase">
                    Streams
                  </p>
                  <p className="mt-0.5 font-geist text-[17px] font-semibold text-white tabular-nums">
                    {stats.count}
                  </p>
                </div>
                <div>
                  <p className="font-mono-code text-[10px] text-white/45 uppercase">
                    Avg / gig
                  </p>
                  <p className="mt-0.5 truncate font-geist text-[15px] font-semibold text-white tabular-nums">
                    {formatArenaMoney(Math.round(stats.average), activeCurrency)}
                  </p>
                </div>
                <div>
                  <p className="font-mono-code text-[10px] text-white/45 uppercase">
                    Biggest win
                  </p>
                  <p className="mt-0.5 truncate font-geist text-[15px] font-semibold text-white tabular-nums">
                    {formatArenaMoney(stats.biggest, activeCurrency)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Monthly Head-to-Head Bar Chart (Jan–Dec) */}
      <section className="mt-6 rounded-2xl border border-white/10 bg-[#15171c] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-geist text-[17px] font-semibold text-white">
              Monthly Head-to-Head ({snapshot.year})
            </h2>
            <p className="text-[12px] text-white/55">
              {hoveredMonth !== null ? (
                <span className="font-mono-code text-white/85 tabular-nums">
                  {MONTH_LABELS[hoveredMonth]} {snapshot.year}:{" "}
                  {ownerProfile?.display_name ?? "Owner"}{" "}
                  {formatArenaMoney(
                    ownerStats?.monthly[hoveredMonth] ?? 0,
                    activeCurrency,
                  )}
                  {rivalProfile
                    ? ` · ${rivalProfile.display_name} ${formatArenaMoney(
                        rivalStats?.monthly[hoveredMonth] ?? 0,
                        activeCurrency,
                      )}`
                    : ""}
                </span>
              ) : (
                "Hover any month to inspect exact side-by-side totals"
              )}
            </p>
          </div>
          <div className="flex items-center gap-4 font-mono-code text-[11px] text-white/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#d6dce6]" />
              {ownerProfile?.display_name ?? "Owner"}
            </span>
            {rivalProfile && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#7dd3fc]" />
                {rivalProfile.display_name}
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-12 items-end gap-1.5 pt-2 tablet:gap-3">
          {MONTH_LABELS.map((label, idx) => {
            const oVal = ownerStats?.monthly[idx] ?? 0;
            const rVal = rivalStats?.monthly[idx] ?? 0;
            const oPct =
              maxMonthlyVal > 0 ? Math.max(oVal > 0 ? 6 : 2, (oVal / maxMonthlyVal) * 100) : 2;
            const rPct =
              maxMonthlyVal > 0 ? Math.max(rVal > 0 ? 6 : 2, (rVal / maxMonthlyVal) * 100) : 2;

            return (
              <div
                key={label}
                onMouseEnter={() => setHoveredMonth(idx)}
                onMouseLeave={() => setHoveredMonth(null)}
                className="group flex flex-col items-center gap-2"
              >
                <div className="flex h-[132px] w-full items-end justify-center gap-1 rounded-lg bg-white/[0.025] px-1 pt-2 pb-1 transition-colors group-hover:bg-white/[0.06]">
                  <div
                    className="w-1/2 max-w-[14px] rounded-t-xs bg-[#d6dce6] transition-all duration-300"
                    style={{
                      height: `${oPct}%`,
                      opacity: oVal > 0 ? 1 : 0.14,
                    }}
                    title={`${ownerProfile?.display_name ?? "Owner"} (${label}): ${formatArenaMoney(oVal, activeCurrency)}`}
                  />
                  {rivalProfile && (
                    <div
                      className="w-1/2 max-w-[14px] rounded-t-xs bg-[#7dd3fc] transition-all duration-300"
                      style={{
                        height: `${rPct}%`,
                        opacity: rVal > 0 ? 1 : 0.14,
                      }}
                      title={`${rivalProfile.display_name} (${label}): ${formatArenaMoney(rVal, activeCurrency)}`}
                    />
                  )}
                </div>
                <span className="font-mono-code text-[10px] text-white/50 group-hover:text-white">
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Forms Row: Log New Income + Your Status & Target */}
      <section className="mt-6 grid grid-cols-1 gap-6 desktop:grid-cols-12">
        {/* Log Extra Income Form */}
        <form
          onSubmit={handleAddIncome}
          className="rounded-2xl border border-white/10 bg-[#15171c] p-6 desktop:col-span-7"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-geist text-[17px] font-semibold text-white">
              Log New Extra Income
            </h2>
            <span className="font-mono-code text-[10px] tracking-[0.1em] text-white/45 uppercase">
              Adds to your score
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 tablet:grid-cols-2">
            <div className="tablet:col-span-2">
              <label
                htmlFor="income-title"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                Income Title / Client / Gig
              </label>
              <input
                id="income-title"
                name="title"
                required
                placeholder="e.g. Landing page build for Fintech client"
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[14px] text-white placeholder:text-white/30 focus:border-[#d6dce6] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="income-stream"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                Income Stream
              </label>
              <select
                id="income-stream"
                name="stream_type"
                defaultValue={ARENA_STREAM_TYPES[0]}
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[14px] text-white focus:border-[#d6dce6] focus:outline-none"
              >
                {ARENA_STREAM_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label
                  htmlFor="income-amount"
                  className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
                >
                  Amount
                </label>
                <input
                  id="income-amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="250000"
                  className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[14px] text-white placeholder:text-white/30 tabular-nums focus:border-[#d6dce6] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="income-currency"
                  className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
                >
                  Currency
                </label>
                <select
                  id="income-currency"
                  name="currency"
                  defaultValue={activeCurrency}
                  className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-2 font-mono-code text-[13px] text-white focus:border-[#d6dce6] focus:outline-none"
                >
                  {ARENA_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="income-date"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                Date Earned
              </label>
              <input
                id="income-date"
                name="earned_at"
                type="date"
                required
                defaultValue={todayIso}
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 font-mono-code text-[13px] text-white focus:border-[#d6dce6] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="income-notes"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                Notes (Optional)
              </label>
              <input
                id="income-notes"
                name="notes"
                placeholder="e.g. Paid via milestone 1"
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[14px] text-white placeholder:text-white/30 focus:border-[#d6dce6] focus:outline-none"
              />
            </div>
          </div>

          {incomeFeedback && (
            <p
              className={cn(
                "mt-3 rounded-lg border px-3 py-2 text-[13px]",
                incomeFeedback.type === "ok"
                  ? "border-emerald-400/30 bg-emerald-500/12 text-emerald-300"
                  : "border-rose-400/30 bg-rose-500/12 text-rose-300",
              )}
            >
              {incomeFeedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#d6dce6] px-5 text-[13px] font-semibold text-[#0d0e11] transition-colors hover:bg-white disabled:opacity-60"
          >
            <Plus size={15} aria-hidden="true" />
            <span>{isPending ? "Saving..." : "Log Extra Income"}</span>
          </button>
        </form>

        {/* Your Competition Status & Yearly Goal */}
        <form
          onSubmit={handleUpdateProfile}
          className="rounded-2xl border border-white/10 bg-[#15171c] p-6 desktop:col-span-5"
        >
          <h2 className="font-geist text-[17px] font-semibold text-white">
            Your Status &amp; Target
          </h2>
          <p className="mt-0.5 text-[12px] text-white/55">
            Pause or stop your run anytime so your competitor knows your pace.
          </p>

          {/* 3-State Status Switcher */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {ARENA_STATUSES.map((st) => {
              const active = myStatus === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setMyStatus(st)}
                  className={cn(
                    "flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border font-mono-code text-[11px] font-semibold uppercase transition-colors",
                    active && st === "active"
                      ? "border-emerald-400/50 bg-emerald-500/18 text-emerald-200"
                      : active && st === "paused"
                        ? "border-amber-400/50 bg-amber-500/18 text-amber-200"
                        : active && st === "stopped"
                          ? "border-rose-400/50 bg-rose-500/18 text-rose-200"
                          : "border-white/12 bg-[#0d0e11] text-white/60 hover:text-white",
                  )}
                >
                  {st === "active" && <PlayCircle size={13} />}
                  {st === "paused" && <PauseCircle size={13} />}
                  {st === "stopped" && <StopCircle size={13} />}
                  <span>{st}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 tablet:grid-cols-2">
            <div>
              <label
                htmlFor="my-display-name"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                Display Name
              </label>
              <input
                id="my-display-name"
                name="display_name"
                required
                defaultValue={myProfile?.display_name ?? ""}
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[14px] text-white focus:border-[#d6dce6] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="my-currency"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                Default Currency
              </label>
              <select
                id="my-currency"
                name="currency"
                defaultValue={myProfile?.currency ?? "NGN"}
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 font-mono-code text-[13px] text-white focus:border-[#d6dce6] focus:outline-none"
              >
                {ARENA_CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="tablet:col-span-2">
              <label
                htmlFor="my-goal"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                Yearly Extra Income Goal
              </label>
              <input
                id="my-goal"
                name="yearly_goal"
                type="number"
                step="0.01"
                min="0"
                defaultValue={myProfile?.yearly_goal ?? 0}
                placeholder="5000000"
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[14px] text-white tabular-nums focus:border-[#d6dce6] focus:outline-none"
              />
            </div>

            <div className="tablet:col-span-2">
              <label
                htmlFor="my-status-note"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                Status Note (Optional)
              </label>
              <input
                id="my-status-note"
                name="status_note"
                defaultValue={myProfile?.status_note ?? ""}
                placeholder="e.g. Locking in 2 gigs this month / Paused this week"
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[14px] text-white placeholder:text-white/30 focus:border-[#d6dce6] focus:outline-none"
              />
            </div>
          </div>

          {profileFeedback && (
            <p
              className={cn(
                "mt-3 rounded-lg border px-3 py-2 text-[13px]",
                profileFeedback.type === "ok"
                  ? "border-emerald-400/30 bg-emerald-500/12 text-emerald-300"
                  : "border-rose-400/30 bg-rose-500/12 text-rose-300",
              )}
            >
              {profileFeedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-white/16 bg-[#1c2028] px-5 text-[13px] font-semibold text-white transition-colors hover:border-[#d6dce6]/50 hover:bg-[#252b36] disabled:opacity-60"
          >
            {isPending ? "Saving..." : "Update Status & Target"}
          </button>
        </form>
      </section>

      {/* Activity Ledger */}
      <section className="mt-6 rounded-2xl border border-white/10 bg-[#15171c] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-geist text-[17px] font-semibold text-white">
              Extra Income Ledger ({filteredEntries.length})
            </h2>
            <p className="text-[12px] text-white/55">
              Every logged stream for {snapshot.year} in {activeCurrency}. You
              can only delete your own entries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by player"
              value={playerFilter}
              onChange={(e) => setPlayerFilter(e.target.value)}
              className="h-9 rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[12px] text-white focus:border-[#d6dce6] focus:outline-none"
            >
              <option value="all">Both Players</option>
              {snapshot.profiles.map((p) => (
                <option key={p.user_id} value={p.user_id}>
                  {p.display_name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by stream type"
              value={streamFilter}
              onChange={(e) => setStreamFilter(e.target.value)}
              className="h-9 rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[12px] text-white focus:border-[#d6dce6] focus:outline-none"
            >
              <option value="all">All Streams</option>
              {ARENA_STREAM_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 divide-y divide-white/[0.08] border-t border-white/10">
          {filteredEntries.map((entry) => {
            const owner = profileById.get(entry.user_id);
            const isMine = entry.user_id === snapshot.currentUserId;
            const isOwnerEntry = owner?.role === "owner";

            return (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-3 py-4 tablet:flex-row tablet:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: isOwnerEntry ? "#d6dce6" : "#7dd3fc",
                      }}
                    />
                    <span className="font-geist text-[15px] font-medium text-white">
                      {entry.title}
                    </span>
                    <span className="rounded border border-white/10 bg-[#0d0e11] px-2 py-0.5 font-mono-code text-[10px] text-white/65">
                      {entry.stream_type}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-code text-[11px] text-white/45">
                    <span className="text-white/70">
                      {owner?.display_name ?? "Player"}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums">{entry.earned_at}</span>
                    {entry.notes && (
                      <>
                        <span>·</span>
                        <span className="text-white/55">{entry.notes}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 tablet:justify-end">
                  <span className="font-geist text-[17px] font-semibold text-white tabular-nums">
                    +{formatArenaMoney(entry.amount, entry.currency)}
                  </span>
                  {isMine && (
                    <button
                      type="button"
                      onClick={() => handleDeleteIncome(entry.id)}
                      disabled={isPending}
                      aria-label={`Delete ${entry.title}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-white/45 transition-colors hover:border-rose-400/40 hover:bg-rose-500/12 hover:text-rose-300"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {filteredEntries.length === 0 && (
            <p className="py-10 text-center text-[14px] text-white/45">
              No extra income streams logged for {snapshot.year} in{" "}
              {activeCurrency} yet. Log your first win above to get on the board!
            </p>
          )}
        </div>
      </section>

      {/* Owner-Only Friend Access Management — NEVER rendered for the friend */}
      {snapshot.isOwner && (
        <section className="mt-6 rounded-2xl border border-[#7dd3fc]/25 bg-[#15171c] p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono-code text-[10px] tracking-[0.14em] text-[#7dd3fc] uppercase">
                OWNER ONLY · STRICTLY ISOLATED ACCESS
              </p>
              <h2 className="mt-1 font-geist text-[18px] font-semibold text-white">
                Friend Login &amp; Access Control
              </h2>
              <p className="mt-1 max-w-[66ch] text-[13px] text-white/60">
                Create or reset your friend&apos;s login below. Their account is
                locked to <code className="text-[#d6dce6]">/arena</code> only —
                they cannot see or access your admin dashboard, Business
                Development, projects, blog, or submissions.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyLoginUrl}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/16 bg-[#1c2028] px-3.5 font-mono-code text-[11px] text-[#d6dce6] transition-colors hover:border-[#d6dce6]/50 hover:text-white"
            >
              {copiedLoginUrl ? <Check size={13} /> : <Copy size={13} />}
              <span>
                {copiedLoginUrl ? "Copied /arena/login" : "Copy friend login URL"}
              </span>
            </button>
          </div>

          <form
            onSubmit={handleSaveFriend}
            className="mt-5 grid grid-cols-1 gap-3.5 tablet:grid-cols-4"
          >
            <div>
              <label
                htmlFor="friend-name"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                Friend&apos;s Name
              </label>
              <input
                id="friend-name"
                name="display_name"
                required
                defaultValue={rivalProfile?.display_name ?? ""}
                placeholder="e.g. Tunde"
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[14px] text-white placeholder:text-white/30 focus:border-[#d6dce6] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="friend-email"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                Friend&apos;s Email
              </label>
              <input
                id="friend-email"
                name="email"
                type="email"
                required
                defaultValue={snapshot.friendEmail ?? ""}
                placeholder="friend@gmail.com"
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[14px] text-white placeholder:text-white/30 focus:border-[#d6dce6] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="friend-password"
                className="block font-mono-code text-[10px] tracking-[0.08em] text-white/55 uppercase"
              >
                {snapshot.friendEmail ? "New Password" : "Initial Password"}
              </label>
              <input
                id="friend-password"
                name="password"
                type="password"
                required
                minLength={8}
                placeholder="Min 8 characters"
                className="mt-1.5 h-10 w-full rounded-lg border border-white/14 bg-[#0d0e11] px-3 text-[14px] text-white placeholder:text-white/30 focus:border-[#d6dce6] focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#d6dce6] px-4 text-[13px] font-semibold text-[#0d0e11] transition-colors hover:bg-white disabled:opacity-60"
              >
                <UserPlus size={15} aria-hidden="true" />
                <span>
                  {snapshot.friendEmail
                    ? "Update Friend Login"
                    : "Create Friend Login"}
                </span>
              </button>
            </div>
          </form>

          {friendFeedback && (
            <p
              className={cn(
                "mt-3 rounded-lg border px-3 py-2 text-[13px]",
                friendFeedback.type === "ok"
                  ? "border-emerald-400/30 bg-emerald-500/12 text-emerald-300"
                  : "border-rose-400/30 bg-rose-500/12 text-rose-300",
              )}
            >
              {friendFeedback.text}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
