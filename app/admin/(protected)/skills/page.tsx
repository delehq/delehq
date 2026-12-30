import Link from "next/link";
import { getSkillsGrouped } from "@/lib/data/skills";
import { deleteSkill } from "@/lib/actions/skills.actions";
import { DeleteForm } from "@/components/admin/DeleteForm";
import { AdminListHeader } from "@/components/admin/AdminListHeader";

export default async function AdminSkillsPage() {
  const groups = await getSkillsGrouped();

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
      <AdminListHeader title="Skills" newHref="/admin/skills/new" />
      <div className="flex flex-col gap-6">
        {groups.map((group) => (
          <div
            key={group.category}
            className="rounded-2xl border border-white/10 bg-[#15171c]"
          >
            <div className="border-b border-white/10 px-5 py-3 font-mono-code text-[12px] font-medium tracking-[0.04em] text-white/60 uppercase">
              {group.category}
            </div>
            <div className="flex flex-col divide-y divide-white/10">
              {group.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-white/[0.025]"
                >
                  <p className="min-w-0 flex-1 truncate text-[14px] text-white">
                    {item.name}
                  </p>
                  <div className="flex shrink-0 items-center gap-4">
                    <Link
                      href={`/admin/skills/${item.id}`}
                      className="text-[13px] text-[#d6dce6] underline underline-offset-4 hover:text-white"
                    >
                      Edit
                    </Link>
                    <DeleteForm action={deleteSkill.bind(null, item.id)}>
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
            </div>
          </div>
        ))}
        {groups.length === 0 && (
          <p className="rounded-2xl border border-white/10 bg-[#15171c] px-5 py-8 text-center text-white/45">
            No skills yet.
          </p>
        )}
      </div>
    </div>
  );
}
