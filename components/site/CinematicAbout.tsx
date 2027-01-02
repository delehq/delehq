"use client";

import { useRef } from "react";
import Link from "next/link";
import { useScroll } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { SectionRule } from "@/components/site/SectionRule";
import { MarqueeStrip } from "@/components/site/MarqueeStrip";
import { ScrollColorText } from "@/components/ui/ScrollColorText";
import { RollingText } from "@/components/ui/RollingText";

type CinematicAboutProps = {
  bio: string;
  projectCount: number;
  serviceCount: number;
  experienceYears: number | null;
};

export function CinematicAbout({
  bio,
  projectCount,
  serviceCount,
  experienceYears,
}: CinematicAboutProps) {
  const textRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: textRef,
    offset: ["start 0.88", "end 0.42"],
  });

  const cleanedBio = bio
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean)
    .join(" ");

  const manifesto =
    cleanedBio.length > 40
      ? cleanedBio
      : "I build software from architecture through delivery, with a focus on backend engineering, applied AI and cloud infrastructure. My work also includes full-stack web and mobile products.";

  const statNumber =
    experienceYears && experienceYears > 0
      ? `${experienceYears}+`
      : projectCount > 0
        ? String(projectCount).padStart(2, "0")
        : "04+";

  const statCaption =
    experienceYears && experienceYears > 0
      ? "Years building backend systems, applied AI, cloud infrastructure, and full-stack products."
      : `${projectCount} shipped systems across ${Math.max(1, serviceCount)} engineering disciplines.`;

  return (
    <section id="about" className="scroll-mt-24 bg-cinema-ink text-white">
      <div className="mx-auto max-w-[1640px] px-5 pt-20 pb-20 tablet:px-10 tablet:pt-28 tablet:pb-24 desktop:px-12 desktop:pt-32">
        <SectionRule left="About me" right="What I build" dot />

        <div className="grid grid-cols-1 gap-12 desktop:grid-cols-12 desktop:gap-10">
          {/* Left architectural stat rail */}
          <div className="flex flex-col justify-between gap-8 desktop:col-span-3">
            <div>
              <p className="font-geist text-[64px] leading-none font-normal tracking-[-0.04em] text-white tabular-nums tablet:text-[76px]">
                {statNumber}
              </p>
              <p className="mt-4 max-w-[26ch] font-mono-code text-[11px] leading-[1.6] tracking-[0.05em] text-white/68 uppercase">
                {statCaption}
              </p>
            </div>

            <div className="border-t border-white/14 pt-4">
              <div className="flex items-center gap-2 font-mono-code text-[11px] tracking-[0.06em] text-white/75 uppercase">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-cinema-sage"
                />
                <span>REMOTE · WORLDWIDE</span>
              </div>
              <Link
                href="/about"
                className="group mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-cinema-sage transition-colors hover:text-cinema-mint"
              >
                <RollingText>View full résumé</RollingText>
                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </div>

          {/* Right scroll-illuminated editorial manifesto */}
          <div ref={textRef} className="desktop:col-span-9">
            <ScrollColorText
              text={manifesto}
              progress={scrollYProgress}
              range={[0, 1]}
              highlightColor="#7dd3fc"
              highlights={[
                "backend systems",
                "applied AI",
                "cloud engineering",
                "grounded AI assistants",
                "full-stack products end-to-end",
                "fintech systems",
                "multi-currency payments and payouts",
                "UI/UX direction",
                "production software",
                "from idea to scale",
                "AI automation",
              ]}
              className="font-geist text-[clamp(26px,3.4vw,52px)] leading-[1.18] font-normal tracking-[-0.03em] text-balance"
            />
          </div>
        </div>
      </div>

      {/* Transition kinetic marquee into Selected Work */}
      <MarqueeStrip
        items={[
          "Selected Work",
          "Production Systems",
          "Custom Software",
          "Applied AI Engineering",
          "Cloud Engineering",
        ]}
      />
    </section>
  );
}
