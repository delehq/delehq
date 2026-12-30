import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  markSubmissionRead,
  deleteSubmission,
} from "@/lib/actions/submissions.actions";
import { DeleteForm } from "@/components/admin/DeleteForm";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();
  const { data: items, count } = await supabase
    .from("contact_submissions")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
      <h1 className="font-geist text-[28px] font-semibold tracking-[-0.03em] text-white">
        Submissions
      </h1>
      <div className="flex flex-col gap-3">
        {(items ?? []).map((item) => (
          <div
            key={item.id}
            className={cn(
              "rounded-2xl border p-5",
              item.is_read
                ? "border-white/10 bg-[#15171c]"
                : "border-[#d6dce6]/35 bg-[#1c2028]",
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[15px] font-medium text-white">
                  {item.name}{" "}
                  <span className="text-white/50">· {item.email}</span>
                </p>
                <p className="mt-0.5 font-mono-code text-[11px] text-white/45 tabular-nums">
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-4">
                {!item.is_read && (
                  <form action={markSubmissionRead.bind(null, item.id)}>
                    <button
                      type="submit"
                      className="cursor-pointer text-[13px] text-[#d6dce6] underline underline-offset-4 hover:text-white"
                    >
                      Mark read
                    </button>
                  </form>
                )}
                <DeleteForm action={deleteSubmission.bind(null, item.id)}>
                  <button
                    type="submit"
                    className="cursor-pointer text-[13px] text-[#fda4af] hover:underline"
                  >
                    Delete
                  </button>
                </DeleteForm>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-[14px] leading-[1.6] text-white/80">
              {item.message}
            </p>
          </div>
        ))}
        {(items ?? []).length === 0 && (
          <p className="text-white/45">No submissions yet.</p>
        )}
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-[13px]">
          {page > 1 ? (
            <Link
              href={`/admin/submissions?page=${page - 1}`}
              className="text-[#d6dce6] underline underline-offset-4 hover:text-white"
            >
              Previous
            </Link>
          ) : (
            <span className="text-white/30">Previous</span>
          )}
          <span className="font-mono-code text-[12px] text-white/55 tabular-nums">
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={`/admin/submissions?page=${page + 1}`}
              className="text-[#d6dce6] underline underline-offset-4 hover:text-white"
            >
              Next
            </Link>
          ) : (
            <span className="text-white/30">Next</span>
          )}
        </div>
      )}
    </div>
  );
}
