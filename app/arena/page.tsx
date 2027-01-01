import type { Metadata } from "next";
import { requireArenaSession } from "@/lib/auth/dal";
import { getArenaSnapshot } from "@/lib/arena/data";
import { ArenaDashboard } from "@/components/arena/ArenaDashboard";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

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

  // Owner keeps the full admin dashboard sidebar & shell structure;
  // invited friend accounts see ONLY the isolated standalone Arena view.
  if (isOwner) {
    return (
      <div className="admin-shell flex h-screen flex-col overflow-hidden bg-[#0d0e11] text-[#f4f6fa] tablet:flex-row">
        <AdminSidebar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-5 tablet:p-8">
          <ArenaDashboard snapshot={snapshot} />
        </main>
      </div>
    );
  }

  return (
    <div className="admin-shell min-h-screen bg-[#0d0e11] text-[#f4f6fa]">
      <ArenaDashboard snapshot={snapshot} />
    </div>
  );
}
