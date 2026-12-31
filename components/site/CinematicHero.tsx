"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowUpRight, Maximize2, X } from "lucide-react";
import { GradientPlaceholder } from "@/components/site/GradientPlaceholder";
import { ParticleWordmark } from "@/components/site/ParticleWordmark";
import { cn } from "@/lib/utils";

export type HeroProject = {
  id: string;
  slug: string;
  title: string;
  category: string;
  year: number;
  imageUrl: string | null;
};

type CinematicHeroProps = {
  headshotUrl: string | null;
  fullName: string;
  tagline: string;
  projects: HeroProject[];
};

const CYCLE_MS = 5200;

export function CinematicHero({
  headshotUrl,
  fullName,
  tagline,
  projects,
}: CinematicHeroProps) {
  const dockProjects = projects.slice(0, 4);
  const lenis = useLenis();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  // Auto-cycle the bottom-left accordion project dock
  useEffect(() => {
    if (dockProjects.length <= 1 || paused || galleryOpen) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % dockProjects.length);
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [dockProjects.length, paused, galleryOpen]);

  // Lock background page & Lenis smooth-scroll + close full-screen gallery on Escape
  useEffect(() => {
    if (!galleryOpen) return;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGalleryOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [galleryOpen, lenis]);

  const nameParts = fullName.trim().split(/\s+/).filter(Boolean);
  const displayName = (
    nameParts.length >= 3
      ? `${nameParts[0]} ${nameParts[nameParts.length - 1]}`
      : fullName
  ).toUpperCase();
  const formattedTagline =
    tagline === tagline.toUpperCase()
      ? "Software Engineer & Systems Architect"
      : tagline;

  return (
    <>
      <section
        id="hero-section"
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0d0e11] px-5 pt-28 pb-7 text-white tablet:px-10 tablet:pt-32 desktop:px-12 desktop:pb-10"
      >
        {/* Full-bleed blurred obsidian-titanium portrait backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {headshotUrl ? (
            <Image
              src={headshotUrl}
              alt=""
              fill
              priority
              sizes="100vw"
              className="scale-110 object-cover object-[center_20%] opacity-40 grayscale blur-[8px]"
            />
          ) : (
            <div className="h-full w-full bg-[radial-gradient(ellipse_at_55%_30%,rgba(148,163,184,0.16),rgba(13,14,17,0.98)_68%)]" />
          )}
          {/* Brushed titanium atmospheric wash & deep obsidian vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(120,132,152,0.18)_0%,rgba(18,20,26,0.8)_55%,rgba(13,14,17,0.97)_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d0e11]/65 via-transparent to-[#0d0e11]" />

          {/* Architectural vertical frame margin hairlines */}
          <div className="mx-auto flex h-full max-w-[1640px] justify-between px-0">
            <span className="h-full w-px bg-white/10" />
            <span className="h-full w-px bg-white/10" />
          </div>
        </div>

        {/* Subtle cinematic opening cut-line pulse */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 1, opacity: 0.75 }}
          animate={{ scaleX: 0, opacity: 0 }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px origin-center bg-cinema-mint/70"
        />

        {/* Top atmospheric coordinate strip */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1640px] items-center justify-between border-b border-white/10 pb-4 font-mono-code text-[11px] tracking-[0.06em] text-white/65 uppercase">
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-cinema-mint"
            />
            <span>DELEDEV STUDIO</span>
          </span>
          <span className="hidden tablet:inline">
            WEB · MOBILE · AI SYSTEMS · CLOUD
          </span>
        </div>

        {/* Centerpiece giant edge-to-edge interactive particle display wordmark */}
        <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1640px] flex-col py-10 tablet:py-14">
          <div className="w-full">
            <ParticleWordmark
              text={displayName}
              as="h1"
              radius={56}
              sweepOnEnter
              className="font-display text-[clamp(34px,9.2vw,154px)] leading-[0.9] font-bold tracking-[-0.03em] text-white uppercase tablet:whitespace-nowrap"
            />
          </div>

          <div className="mt-4 flex justify-end tablet:mt-5">
            <p className="shrink-0 font-geist text-[clamp(18px,1.7vw,26px)] leading-[1.15] font-semibold tracking-[-0.02em] text-cinema-mint text-right">
              {formattedTagline}
            </p>
          </div>
        </div>

        {/* Bottom Dock: Left expanding Recent Projects accordion */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1640px] flex-col items-start justify-between gap-6 pt-4 desktop:flex-row desktop:items-end">
          {/* Bottom-left Recent Projects Accordion Dock */}
          {dockProjects.length > 0 ? (
            <div
              className="w-full max-w-[780px]"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <div className="mb-3 flex items-center justify-between gap-4">
                <span className="font-geist text-[12px] font-bold tracking-[0.05em] text-white uppercase">
                  RECENT PROJECTS
                </span>
                <button
                  type="button"
                  onClick={() => setGalleryOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-geist text-[12px] font-bold tracking-[0.05em] text-white/90 uppercase transition-colors hover:text-cinema-mint"
                >
                  <span>EXPAND</span>
                  <Maximize2 size={13} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </div>

              <div className="flex h-[156px] w-full gap-2.5 tablet:h-[188px] desktop:h-[206px]">
                {dockProjects.map((project, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <Link
                      key={project.id}
                      href={`/work/${project.slug}`}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onFocus={() => setActiveIdx(idx)}
                      className={cn(
                        "group relative h-full overflow-hidden rounded-none bg-[#15171c] transition-[flex-grow,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        isActive ? "flex-[3.4]" : "flex-[0.82]",
                      )}
                    >
                      {project.imageUrl ? (
                        <Image
                          src={project.imageUrl}
                          alt={project.title}
                          fill
                          sizes="(min-width: 1280px) 440px, 60vw"
                          className={cn(
                            "object-cover transition-all duration-700",
                            isActive
                              ? "scale-100 grayscale-0 brightness-100"
                              : "scale-110 grayscale brightness-[0.55] contrast-105 group-hover:brightness-75",
                          )}
                        />
                      ) : (
                        <GradientPlaceholder
                          seed={project.title}
                          className={cn(
                            "h-full w-full transition-all duration-500",
                            !isActive && "grayscale brightness-60",
                          )}
                        />
                      )}

                      {/* Subtle dark obsidian tint on inactive slices + bottom scrim on active */}
                      <div
                        className={cn(
                          "absolute inset-0 transition-opacity duration-500",
                          isActive
                            ? "bg-gradient-to-t from-[#090a0d]/90 via-[#090a0d]/15 to-transparent"
                            : "bg-[#12161d]/35",
                        )}
                      />

                      {/* Floating top-right white rounded-square arrow badge (active only) */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-[6px] bg-white text-[#0d0e11] shadow-sm transition-all duration-300 tablet:top-3.5 tablet:right-3.5 tablet:h-9 tablet:w-9",
                          isActive
                            ? "translate-y-0 scale-100 opacity-100 group-hover:bg-[#d6dce6]"
                            : "pointer-events-none -translate-y-1 scale-90 opacity-0",
                        )}
                      >
                        <ArrowUpRight size={17} strokeWidth={2.2} />
                      </span>

                      {/* Bold bottom-left project title (active only) */}
                      <div
                        className={cn(
                          "absolute inset-x-4 bottom-3.5 z-10 transition-all duration-300 tablet:inset-x-5 tablet:bottom-4",
                          isActive
                            ? "translate-y-0 opacity-100"
                            : "pointer-events-none translate-y-2 opacity-0",
                        )}
                      >
                        <p className="truncate font-geist text-[20px] leading-[1.1] font-bold tracking-[-0.03em] text-white drop-shadow-sm tablet:text-[26px]">
                          {project.title}
                        </p>
                      </div>

                      {/* Auto-advancing bottom brushed-platinum progress hairline */}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute right-0 bottom-0 left-0 z-20 h-[3px] bg-white/15"
                        >
                          <motion.span
                            key={`${project.id}-${paused ? "paused" : "run"}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{
                              duration: paused ? 0.2 : CYCLE_MS / 1000,
                              ease: "linear",
                            }}
                            className="block h-full w-full origin-left bg-[#d6dce6]"
                          />
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : (
            <div />
          )}
        </div>
      </section>

      {/* Full-Screen "All Projects" Visual Grid Overlay */}
      <AnimatePresence>
        {galleryOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="All published projects"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-[60] flex flex-col bg-[#0b0c0f]/98 p-5 text-white backdrop-blur-md tablet:p-10"
          >
            <div className="mx-auto flex w-full max-w-[1640px] items-center justify-between border-b border-white/15 pb-4">
              <div className="flex items-baseline gap-3">
                <h2 className="font-geist text-[24px] font-medium tracking-[-0.03em] tablet:text-[32px]">
                  All projects
                </h2>
                <span className="font-mono-code text-[13px] text-cinema-sage">
                  [{String(projects.length).padStart(2, "0")}]
                </span>
              </div>
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] border border-white/15 bg-white/5 px-4 text-[13px] font-medium text-white transition-colors hover:bg-white/12"
              >
                <span>Close</span>
                <X size={15} aria-hidden="true" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="mx-auto mt-6 grid w-full max-w-[1640px] flex-1 grid-cols-1 gap-4 overflow-y-auto overscroll-contain pb-6 tablet:grid-cols-2 desktop:grid-cols-3"
            >
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/work/${project.slug}`}
                  onClick={() => setGalleryOpen(false)}
                  className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-xl border border-white/12 bg-cinema-surface p-5"
                >
                  {project.imageUrl ? (
                    <Image
                      src={project.imageUrl}
                      alt={project.title}
                      fill
                      sizes="(min-width: 1280px) 32vw, (min-width: 810px) 48vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <GradientPlaceholder
                      seed={project.title}
                      className="absolute inset-0"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c0f]/92 via-[#0b0c0f]/35 to-transparent" />

                  {/* Viewfinder corner marks on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 left-3.5 h-3.5 w-3.5 border-t border-l border-white/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 right-3.5 h-3.5 w-3.5 border-t border-r border-white/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b border-l border-white/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 bottom-3.5 h-3.5 w-3.5 border-r border-b border-white/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  <div className="relative z-10 flex items-end justify-between gap-4">
                    <div>
                      <p className="font-geist text-[20px] font-medium tracking-[-0.02em] text-white">
                        {project.title}
                      </p>
                      <p className="mt-0.5 font-mono-code text-[11px] tracking-[0.04em] text-white/75 uppercase">
                        {project.category} · {project.year}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white transition-colors group-hover:border-cinema-mint group-hover:bg-cinema-sage group-hover:text-cinema-deep">
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
