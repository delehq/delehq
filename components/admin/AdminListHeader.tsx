import Link from "next/link";

export function AdminListHeader({
  title,
  newHref,
}: {
  title: string;
  newHref: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="font-geist text-[28px] font-semibold tracking-[-0.03em] text-white">
        {title}
      </h1>
      <Link
        href={newHref}
        className="rounded-lg bg-[#d6dce6] px-4 py-2 text-[13px] font-semibold text-[#0d0e11] transition-colors hover:bg-white"
      >
        Add new
      </Link>
    </div>
  );
}
