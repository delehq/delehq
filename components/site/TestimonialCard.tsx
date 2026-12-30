"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { getMediaUrl } from "@/lib/supabase/storage";

type Testimonial = {
  quote: string;
  back_content: string | null;
  author_name: string;
  author_role: string | null;
  avatar_path?: string | null;
};

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  const [flipped, setFlipped] = useState(false);
  const canFlip = Boolean(testimonial.back_content);
  const avatarUrl = getMediaUrl(testimonial.avatar_path);

  return (
    <div
      className="relative h-[340px] [perspective:1200px]"
      onMouseEnter={() => canFlip && setFlipped(true)}
      onMouseLeave={() => canFlip && setFlipped(false)}
    >
      <motion.div
        className="relative h-full w-full rounded-2xl border border-white/12 bg-cinema-surface [transform-style:preserve-3d]"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", duration: 0.6, bounce: 0.15 }}
      >
        <div className="absolute inset-0 flex flex-col justify-between p-6 [backface-visibility:hidden]">
          <div>
            <span
              aria-hidden="true"
              className="block font-display text-[28px] leading-none text-cinema-sage"
            >
              &ldquo;
            </span>
            <p className="mt-2 text-[15px] leading-[1.6] text-white/85">
              {testimonial.quote}
            </p>
          </div>
          <div className="flex items-center gap-3 border-t border-white/10 pt-4">
            {avatarUrl && (
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/15">
                <Image src={avatarUrl} alt="" fill className="object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-geist text-[15px] font-medium text-white">
                {testimonial.author_name}
              </p>
              {testimonial.author_role && (
                <p className="truncate font-mono-code text-[11px] text-white/60">
                  {testimonial.author_role}
                </p>
              )}
            </div>
          </div>
        </div>
        {canFlip && (
          <div className="absolute inset-0 flex flex-col justify-center rounded-2xl bg-[#1c2028] p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <p className="text-[15px] leading-[1.6] text-white/90">
              {testimonial.back_content}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
