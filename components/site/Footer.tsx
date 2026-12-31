"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { RollingText } from "@/components/ui/RollingText";
import { ParticleWordmark } from "@/components/site/ParticleWordmark";
import type { SocialLink } from "@/types/database.types";

type FooterProps = {
  fullName: string;
  tagline: string;
  contactEmail: string | null;
  socialLinks: SocialLink[];
  showBlog: boolean;
};

// Static deterministic star coordinates for the night-forest horizon sky
const STARS = [
  { x: 6, y: 12, r: 1.1, o: 0.55 },
  { x: 14, y: 26, r: 0.9, o: 0.4 },
  { x: 22, y: 9, r: 1.3, o: 0.65 },
  { x: 31, y: 20, r: 0.9, o: 0.35 },
  { x: 42, y: 14, r: 1.2, o: 0.5 },
  { x: 53, y: 8, r: 1.0, o: 0.6 },
  { x: 64, y: 22, r: 1.4, o: 0.55 },
  { x: 72, y: 11, r: 0.9, o: 0.45 },
  { x: 83, y: 18, r: 1.2, o: 0.6 },
  { x: 91, y: 9, r: 1.0, o: 0.5 },
  { x: 18, y: 38, r: 0.8, o: 0.3 },
  { x: 77, y: 33, r: 1.0, o: 0.4 },
  { x: 88, y: 29, r: 0.9, o: 0.35 },
  { x: 47, y: 30, r: 0.9, o: 0.35 },
];

export function Footer({
  fullName,
  tagline,
  contactEmail,
  socialLinks,
  showBlog,
}: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });

  // Subtle scroll-driven rise out from behind the foreground horizon ridge
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [36, 0]);

  const year = new Date().getFullYear();
  const links = socialLinks.filter((s) => s.url && s.url !== "#");

  return (
    <footer
      id="site-footer"
      ref={footerRef}
      className="relative overflow-hidden text-white"
      style={{
        background:
          "linear-gradient(180deg, #1b2029 0%, #232a36 28%, #101218 66%, #090a0d 100%)",
      }}
    >
      {/* Night sky & Depth-Masked Interactive Wordmark Stage */}
      <div className="relative flex min-h-[420px] flex-col items-center justify-end overflow-hidden pt-24 tablet:min-h-[540px] desktop:min-h-[620px]">
        {/* Crisp starfield SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 60"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 h-[62%] w-full"
        >
          {STARS.map((s, idx) => (
            <circle
              key={idx}
              cx={s.x}
              cy={s.y}
              r={s.r * 0.14}
              fill="#ffffff"
              opacity={s.o}
            />
          ))}
        </svg>

        {/* Distant mountain range behind wordmark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 360"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[64%] w-full"
        >
          <path
            d="M0 240 L180 155 L340 205 L560 112 L760 178 L980 86 L1190 165 L1340 120 L1440 158 L1440 360 L0 360 Z"
            fill="#161a22"
            opacity="0.78"
          />
        </svg>

        {/* Giant Interactive Display Wordmark sandwiched between distant and foreground ridges */}
        <motion.div
          style={{ y: wordmarkY }}
          className="relative z-20 mb-24 flex w-full max-w-[1640px] justify-center px-4 select-none tablet:mb-16 desktop:mb-14"
        >
          <div className="inline-flex flex-col items-start text-left">
            <p className="pl-1 font-mono-code text-[11px] tracking-[0.22em] text-cinema-mint/90 uppercase tablet:pl-2">
              {fullName}
            </p>
            <div className="mt-2">
              <ParticleWordmark
                text="DELEDEV"
                as="p"
                radius={58}
                sweepOnEnter
                className="text-left font-display text-[clamp(44px,13.5vw,216px)] leading-[0.86] font-bold tracking-[-0.03em] text-white uppercase whitespace-nowrap"
              />
            </div>
          </div>
        </motion.div>

        {/* Foreground ridge overlapping only the lower base of the giant letters */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[25%] w-full tablet:h-[31%] desktop:h-[35%]"
        >
          <defs>
            <linearGradient id="ridge-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b202b" />
              <stop offset="45%" stopColor="#101218" />
              <stop offset="100%" stopColor="#090a0d" />
            </linearGradient>
          </defs>
          <path
            d="M0 150 L210 105 L430 148 L670 62 L855 128 L1080 54 L1280 116 L1440 88 L1440 240 L0 240 Z"
            fill="url(#ridge-fill)"
          />
          <path
            d="M0 150 L210 105 L430 148 L670 62 L855 128 L1080 54 L1280 116 L1440 88"
            fill="none"
            stroke="rgba(214,220,230,0.3)"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Lower Dark Sitemap & CTA Band */}
      <div className="relative z-40 bg-[#090a0d]">
        <div className="mx-auto max-w-[1640px] px-5 pt-10 pb-12 tablet:px-10 desktop:px-12">
          <div className="grid grid-cols-1 gap-12 border-t border-white/12 pt-12 desktop:grid-cols-12">
            {/* Left CTA */}
            <div className="desktop:col-span-5">
              <p className="font-geist text-[clamp(26px,2.8vw,40px)] leading-[1.12] font-normal tracking-[-0.03em] text-white">
                {tagline}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/#contact"
                  className="group inline-flex h-[46px] items-center gap-2 rounded-[8px] bg-cinema-sage px-6 text-[14px] font-semibold text-cinema-deep transition-colors hover:bg-white"
                >
                  <RollingText>Let&apos;s talk</RollingText>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                {contactEmail && (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex h-[46px] items-center rounded-[8px] border border-white/18 px-5 font-mono-code text-[12px] text-white/80 transition-colors hover:border-white/40 hover:text-white"
                  >
                    {contactEmail}
                  </a>
                )}
              </div>
            </div>

            {/* Right 3-column sitemap */}
            <div className="grid grid-cols-2 gap-8 tablet:grid-cols-3 desktop:col-span-7">
              <div>
                <p className="font-mono-code text-[11px] tracking-[0.06em] text-white/50 uppercase">
                  Explore
                </p>
                <ul className="mt-4 space-y-2.5 text-[15px] text-white/80">
                  <li>
                    <Link
                      href="/"
                      className="group inline-block transition-colors hover:text-cinema-mint"
                    >
                      <RollingText>Home</RollingText>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/work"
                      className="group inline-block transition-colors hover:text-cinema-mint"
                    >
                      <RollingText>Selected work</RollingText>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/brag-sheet"
                      className="group inline-block transition-colors hover:text-cinema-mint"
                    >
                      <RollingText>Brag sheet</RollingText>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/about"
                      className="group inline-block transition-colors hover:text-cinema-mint"
                    >
                      <RollingText>Résumé</RollingText>
                    </Link>
                  </li>
                  {showBlog && (
                    <li>
                      <Link
                        href="/blog"
                        className="group inline-block transition-colors hover:text-cinema-mint"
                      >
                        <RollingText>Writing</RollingText>
                      </Link>
                    </li>
                  )}
                </ul>
              </div>

              <div>
                <p className="font-mono-code text-[11px] tracking-[0.06em] text-white/50 uppercase">
                  Sections
                </p>
                <ul className="mt-4 space-y-2.5 text-[15px] text-white/80">
                  <li>
                    <Link
                      href="/#approach"
                      className="group inline-block transition-colors hover:text-cinema-mint"
                    >
                      <RollingText>Architecture</RollingText>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#experience"
                      className="group inline-block transition-colors hover:text-cinema-mint"
                    >
                      <RollingText>Capabilities</RollingText>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#process"
                      className="group inline-block transition-colors hover:text-cinema-mint"
                    >
                      <RollingText>Process</RollingText>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#pricing"
                      className="group inline-block transition-colors hover:text-cinema-mint"
                    >
                      <RollingText>Pricing</RollingText>
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-mono-code text-[11px] tracking-[0.06em] text-white/50 uppercase">
                  Socials
                </p>
                <ul className="mt-4 space-y-2.5 text-[15px] text-white/80">
                  {links.map((s) => (
                    <li key={s.platform}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1 capitalize transition-colors hover:text-cinema-mint"
                      >
                        <RollingText>{s.platform}</RollingText>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom copyright & privacy bar */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 font-mono-code text-[11px] tracking-[0.06em] text-white/55 uppercase tablet:flex-row tablet:items-center">
            <Link
              href="/privacy"
              className="transition-colors hover:text-cinema-mint"
            >
              Privacy Policy
            </Link>
            <p>
              © {year} {fullName.toUpperCase()} · DELEDEV. ALL RIGHTS RESERVED.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
