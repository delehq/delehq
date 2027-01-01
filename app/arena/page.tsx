import type { Metadata } from "next";
import { requireArenaSession } from "@/lib/auth/dal";
import { getArenaSnapshot } from "@/lib/arena/data";
import { ArenaDashboard } from "@/components/arena/ArenaDashboard";

export const metadata: Metadata = {
  title: "Income Arena — Extra Income Race",
  robots: { index: false, follow: false },
};

export default async function ArenaPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const { user, isOwner } = await requireArenaSession();
  const { year: yearParam } = await searchParams;

  const currentYear = new Date().getFullYear();
  const parsedYear = Number(yearParam);
  const year =
    Number.isInteger(parsedYear) && parsedYear >= 2020 && parsedYear <= 2100
      ? parsedYear
      : currentYear;

  const snapshot = await getArenaSnapshot(year, user.id, isOwner);

  return (
    <div className="admin-shell min-h-screen bg-[#0d0e11] text-[#f4f6fa]">
      <ArenaDashboard snapshot={snapshot} />
    </div>
  );
}
