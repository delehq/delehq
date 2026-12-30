import Link from "next/link";
import { getServices } from "@/lib/data/services";
import { deleteService } from "@/lib/actions/services.actions";
import { DeleteForm } from "@/components/admin/DeleteForm";
import { AdminListHeader } from "@/components/admin/AdminListHeader";

export default async function AdminServicesPage() {
  const items = await getServices();

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
      <AdminListHeader title="Services" newHref="/admin/services/new" />
      <div className="flex flex-col divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#15171c]">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.025]"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium text-white">
                {item.title}
              </p>
              <p className="truncate text-[13px] text-white/55">
                {item.description}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <Link
                href={`/admin/services/${item.id}`}
                className="text-[13px] text-[#d6dce6] underline underline-offset-4 hover:text-white"
              >
                Edit
              </Link>
              <DeleteForm action={deleteService.bind(null, item.id)}>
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
