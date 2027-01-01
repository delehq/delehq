export const ARENA_CURRENCIES = ["NGN", "USD", "GBP", "EUR"] as const;
export type ArenaCurrency = (typeof ARENA_CURRENCIES)[number];

export const ARENA_STATUSES = ["active", "paused", "stopped"] as const;
export type ArenaStatus = (typeof ARENA_STATUSES)[number];

export const ARENA_STREAM_TYPES = [
  "Freelance Gig",
  "Contract / Retainer",
  "Consulting",
  "Product / SaaS",
  "Referral / Commission",
  "Bonus / Bounty",
  "Investments / Dividends",
  "Other Side Income",
] as const;

export type ArenaProfile = {
  user_id: string;
  display_name: string;
  role: "owner" | "rival";
  status: ArenaStatus;
  status_note: string | null;
  yearly_goal: number;
  currency: ArenaCurrency;
  accent_color: string;
  updated_at: string;
};

export type ArenaIncome = {
  id: string;
  user_id: string;
  title: string;
  stream_type: string;
  amount: number;
  currency: ArenaCurrency;
  earned_at: string;
  notes: string | null;
  created_at: string;
};

export type ArenaSnapshot = {
  setupRequired: boolean;
  setupError?: string;
  year: number;
  availableYears: number[];
  currentUserId: string;
  isOwner: boolean;
  profiles: ArenaProfile[];
  incomes: ArenaIncome[];
  friendEmail: string | null;
};

const CURRENCY_LOCALE: Record<ArenaCurrency, string> = {
  NGN: "en-NG",
  USD: "en-US",
  GBP: "en-GB",
  EUR: "de-DE",
};

export function formatArenaMoney(amount: number, currency: ArenaCurrency): string {
  try {
    return new Intl.NumberFormat(CURRENCY_LOCALE[currency] ?? "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

export const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;
