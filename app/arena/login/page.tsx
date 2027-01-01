import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import { ArenaLoginForm } from "@/components/arena/ArenaLoginForm";

export const metadata: Metadata = {
  title: "Income Arena — Sign In",
  robots: { index: false, follow: false },
};

export default function ArenaLoginPage() {
  return (
    <div className="admin-shell flex min-h-screen items-center justify-center bg-[#0d0e11] px-5 py-12 text-[#f4f6fa]">
      <div className="w-full max-w-[420px] rounded-2xl border border-white/12 bg-[#15171c] p-7 shadow-[0_24px_80px_rgba(0,0,0,0.55)] tablet:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d6dce6]/25 bg-[#1c2028] text-[#d6dce6]">
            <Trophy size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono-code text-[10px] tracking-[0.16em] text-[#7dd3fc] uppercase">
              PRIVATE 2-PLAYER TRACKER
            </p>
            <h1 className="font-geist text-[22px] leading-tight font-semibold tracking-[-0.03em] text-white">
              Income Arena
            </h1>
          </div>
        </div>

        <p className="mt-4 text-[13px] leading-[1.6] text-white/60">
          Sign in to log your extra income streams, track monthly progress, and
          see who&apos;s leading this year&apos;s race.
        </p>

        <ArenaLoginForm />
      </div>
    </div>
  );
}
