import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function BlogSidebar({ contactEmail }: { contactEmail: string | null }) {
  return (
    <aside className="hidden shrink-0 desktop:sticky desktop:top-[104px] desktop:block desktop:w-[300px]">
      <div className="flex flex-col gap-4 rounded-2xl border border-white/14 bg-cinema-surface p-6 text-white">
        <span className="font-mono-code text-[11px] tracking-[0.06em] text-cinema-sage uppercase">
          Need an architect?
        </span>
        <p className="text-[15px] leading-[1.6] text-white/80">
          Have a system in mind or a question about this engineering post?
          Let&apos;s talk through it directly.
        </p>
        <Link
          href="/#contact"
          className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-[8px] bg-cinema-sage px-4 text-[13px] font-semibold text-cinema-deep transition-colors hover:bg-white"
        >
          <span>Start a conversation</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        {contactEmail && (
          <a
            href={`mailto:${contactEmail}`}
            className="font-mono-code text-[12px] text-white/65 underline underline-offset-4 transition-colors hover:text-cinema-mint"
          >
            {contactEmail}
          </a>
        )}
      </div>
    </aside>
  );
}
