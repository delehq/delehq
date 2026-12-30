import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function SiteNotFound() {
  return (
    <section className="flex min-h-[82svh] flex-col items-center justify-center gap-6 px-5 text-center text-white">
      <p className="font-mono-code text-[12px] tracking-[0.08em] text-cinema-sage uppercase">
        404 · PAGE NOT FOUND
      </p>
      <h1 className="max-w-[620px] font-geist text-[clamp(44px,6vw,84px)] leading-[1.02] font-normal tracking-[-0.04em] text-white">
        Lost in the stack.
      </h1>
      <p className="max-w-[44ch] text-[16px] leading-[1.6] text-white/70">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex h-[46px] items-center gap-2 rounded-[8px] bg-cinema-sage px-6 text-[14px] font-semibold text-cinema-deep transition-colors hover:bg-white"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to home</span>
      </Link>
    </section>
  );
}
