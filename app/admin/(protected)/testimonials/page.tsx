import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { deleteTestimonial } from "@/lib/actions/testimonials.actions";
import { DeleteForm } from "@/components/admin/DeleteForm";
import { AdminListHeader } from "@/components/admin/AdminListHeader";

export default async function AdminTestimonialsPage() {
  const supabase = await createClient();
  const { data: items } = await supabase
    .from("testimonials")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
      <AdminListHeader
        title="Testimonials"
        newHref="/admin/testimonials/new"
      />
      <div className="flex flex-col divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#15171c]">
        {(items ?? []).map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.025]"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium text-white">
                {item.author_name}
                {!item.is_published && (
                  <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-white/65">
                    Hidden
                  </span>
                )}
              </p>
              <p className="truncate text-[13px] text-white/55">{item.quote}</p>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <Link
                href={`/admin/testimonials/${item.id}`}
                className="text-[13px] text-[#d6dce6] underline underline-offset-4 hover:text-white"
              >
                Edit
              </Link>
              <DeleteForm action={deleteTestimonial.bind(null, item.id)}>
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
        {(items ?? []).length === 0 && (
          <p className="px-5 py-8 text-center text-white/45">
            No testimonials yet.
          </p>
        )}
      </div>
    </div>
  );
}
