import Link from "next/link";
import { getExperience } from "@/lib/data/experience";
import { deleteExperience } from "@/lib/actions/experience.actions";
import { DeleteForm } from "@/components/admin/DeleteForm";
import { AdminListHeader } from "@/components/admin/AdminListHeader";

export default async function AdminExperiencePage() {
  const items = await getExperience();

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
      <AdminListHeader title="Experience" newHref="/admin/experience/new" />
      <div className="flex flex-col divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#15171c]">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.025]"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium text-white">
                {item.role} <span className="text-white/50">· {item.company}</span>
              </p>
              <p className="truncate font-mono-code text-[12px] text-white/55 tabular-nums">
                {item.start_date} — {item.end_date ?? "Present"}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <Link
                href={`/admin/experience/${item.id}`}
                className="text-[13px] text-[#d6dce6] underline underline-offset-4 hover:text-white"
              >
                Edit
              </Link>
              <DeleteForm action={deleteExperience.bind(null, item.id)}>
                <button
                  type="submit"
                  className="cursor-pointer text-[13px] text-[#fda4af] hover:underline"
                >
                  Delete
                </button>
              </DeleteForm>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="px-5 py-8 text-center text-white/45">No entries yet.</p>
        )}
      </div>
    </div>
  );
}
