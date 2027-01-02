"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { SectionRule } from "@/components/site/SectionRule";
import { cn } from "@/lib/utils";

type ArchitectureLayer = {
  id: string;
  headline: string;
  layerTag: string;
  detail: string;
};

const LAYERS: ArchitectureLayer[] = [
  {
    id: "interface",
    headline: "What users touch.",
    layerTag: "LAYER 01 · CLIENT EXPERIENCE",
    detail:
      "Accessible web and mobile interfaces engineered in React, Next.js, Angular and React Native.",
  },
  {
    id: "services",
    headline: "How services talk.",
    layerTag: "LAYER 02 · APIS & EVENT MESH",
    detail:
      "Typed APIs and services in NestJS, ASP.NET Core, Go and Python, with deliberate transaction, authentication and event boundaries.",
  },
  {
    id: "automation",
    headline: "How it thinks.",
    layerTag: "LAYER 03 · APPLIED AI & AUTOMATION",
    detail:
      "Applied AI engineering: grounded RAG assistants, hybrid retrieval, recommendation systems, generative AI integrations and automated data pipelines.",
  },
  {
    id: "infrastructure",
    headline: "Where it scales.",
    layerTag: "LAYER 04 · CLOUD ENGINEERING",
    detail:
      "Cloud engineering across AWS, Azure and Cloudflare: containerized delivery with Docker and Kubernetes, CI/CD pipelines, cloud storage and observability.",
  },
];

function IsometricStack({
  activeStep,
  mobile = false,
}: {
  activeStep: number;
  mobile?: boolean;
}) {
  const isIsometric = activeStep >= 1;

  return (
    <div
      className={cn(
        "relative",
        mobile
          ? "h-[240px] w-[260px] scale-[0.78] tablet:h-[300px] tablet:w-[340px] tablet:scale-95"
          : "h-[340px] w-[380px] scale-95 desktop:h-[360px] desktop:w-[400px] desktop:scale-100",
      )}
      style={{ perspective: "1400px" }}
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
        animate={{
          rotateX: isIsometric ? 56 : 0,
          rotateZ: isIsometric ? -36 : 0,
          scale: isIsometric ? 0.88 : 0.96,
        }}
        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* LAYER 4 (Base): Cloud & Infrastructure — Brushed Gunmetal Titanium */}
        <motion.div
          className="absolute inset-0 rounded-2xl border border-white/25 bg-[#252a36] p-5 text-white"
          animate={{
            z: activeStep >= 3 ? -120 : -18,
            opacity: activeStep >= 3 ? 1 : 0,
          }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between font-mono-code text-[10px] font-semibold tracking-[0.06em] text-cinema-mint uppercase">
              <span>CLOUD · AWS / AZURE</span>
              <span>99.9% SLA</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-9 rounded-md border border-white/16 bg-white/8"
                />
              ))}
            </div>
            <div className="flex items-center justify-between font-mono-code text-[10px] tracking-[0.05em] text-white/75 uppercase">
              <span>DOCKER · CI/CD</span>
              <span>MULTI-REGION</span>
            </div>
          </div>
        </motion.div>

        {/* LAYER 3: AI & Automation Orchestration */}
        <motion.div
          className="absolute inset-0 rounded-2xl border border-white/25 bg-[#151821]/95 p-5 text-white"
          animate={{
            z: activeStep >= 3 ? -38 : activeStep >= 2 ? -58 : -12,
            opacity: activeStep >= 2 ? 1 : 0,
          }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between font-mono-code text-[10px] tracking-[0.06em] text-cinema-mint uppercase">
              <span>AI AGENTS &amp; QUEUES</span>
              <span>LIVE PIPELINE</span>
            </div>
            <svg
              viewBox="0 0 320 140"
              className="h-32 w-full"
              aria-hidden="true"
            >
              <path
                d="M36 70 H120 L160 34 H284 M120 70 L160 106 H284"
                stroke="#e2e8f0"
                strokeWidth="1.5"
                fill="none"
                strokeOpacity="0.85"
              />
              <circle cx="36" cy="70" r="8" fill="#e2e8f0" />
              <circle cx="120" cy="70" r="7" fill="#94a3b8" />
              <circle cx="160" cy="34" r="6" fill="#e2e8f0" />
              <circle cx="160" cy="106" r="6" fill="#e2e8f0" />
              <rect
                x="252"
                y="22"
                width="44"
                height="24"
                rx="5"
                fill="rgba(226,232,240,0.16)"
                stroke="#e2e8f0"
              />
              <rect
                x="252"
                y="94"
                width="44"
                height="24"
                rx="5"
                fill="rgba(148,163,184,0.16)"
                stroke="#94a3b8"
              />
            </svg>
            <div className="font-mono-code text-[10px] tracking-[0.05em] text-white/65 uppercase">
              WORKERS · LLM ROUTING · WEBHOOKS
            </div>
          </div>
        </motion.div>

        {/* LAYER 2: API & Event Mesh */}
        <motion.div
          className="absolute inset-0 rounded-2xl border border-white/30 bg-[#1b1f29]/90 p-5 text-white backdrop-blur-xs"
          animate={{
            z:
              activeStep >= 3
                ? 42
                : activeStep >= 2
                  ? 22
                  : activeStep >= 1
                    ? -8
                    : -6,
            opacity: activeStep >= 1 ? 1 : 0,
          }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between font-mono-code text-[10px] tracking-[0.06em] text-cinema-mint uppercase">
              <span>API &amp; DATA CONTRACT</span>
              <span>TYPED SCHEMA</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg border border-cinema-mint/40 bg-cinema-mint/10 p-3">
                <span className="block h-2 w-2 rounded-full bg-cinema-mint" />
                <span className="mt-3 block h-1.5 w-12 rounded-full bg-white/50" />
              </div>
              <div className="rounded-lg border border-white/20 bg-white/5 p-3">
                <span className="block h-2 w-2 rounded-full bg-cinema-sage" />
                <span className="mt-3 block h-1.5 w-14 rounded-full bg-white/45" />
              </div>
              <div className="rounded-lg border border-cinema-mint/40 bg-cinema-mint/10 p-3">
                <span className="block h-2 w-2 rounded-full bg-cinema-mint" />
                <span className="mt-3 block h-1.5 w-10 rounded-full bg-white/50" />
              </div>
            </div>
            <div className="font-mono-code text-[10px] tracking-[0.05em] text-white/70 uppercase">
              NESTJS · .NET · GO · POSTGRES
            </div>
          </div>
        </motion.div>

        {/* LAYER 1 (Top): Client UI Surface */}
        <motion.div
          className="absolute inset-0 rounded-2xl border border-white/25 bg-[#e9edf3] p-5 text-[#0d0e11]"
          animate={{
            z:
              activeStep >= 3
                ? 122
                : activeStep >= 2
                  ? 102
                  : activeStep >= 1
                    ? 76
                    : 0,
          }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between border-b border-cinema-deep/12 pb-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cinema-deep" />
                <span className="h-2.5 w-2.5 rounded-full bg-cinema-sage" />
                <span className="h-2.5 w-2.5 rounded-full bg-cinema-deep/25" />
              </div>
              <span className="font-mono-code text-[10px] font-semibold tracking-[0.05em] text-cinema-deep/70 uppercase">
                NEXT.JS / ANGULAR / REACT NATIVE
              </span>
            </div>

            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-7 rounded-xl bg-cinema-deep p-4 text-white">
                <span className="block font-mono-code text-[9px] text-cinema-mint uppercase">
                  SYSTEM STATUS
                </span>
                <span className="mt-2 block font-geist text-[18px] leading-tight font-medium">
                  Production Ready
                </span>
                <span className="mt-3 block h-1.5 w-20 rounded-full bg-cinema-sage" />
              </div>
              <div className="col-span-5 flex flex-col gap-2.5">
                <div className="flex-1 rounded-xl border border-cinema-deep/15 bg-white p-3">
                  <span className="block h-1.5 w-10 rounded-full bg-cinema-deep/35" />
                  <span className="mt-2 block h-2 w-14 rounded-full bg-cinema-deep" />
                </div>
                <div className="flex-1 rounded-xl bg-cinema-sage/45 p-3">
                  <span className="block h-1.5 w-12 rounded-full bg-cinema-deep/45" />
                  <span className="mt-2 block h-2 w-10 rounded-full bg-cinema-deep" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between font-mono-code text-[10px] tracking-[0.05em] text-cinema-deep/70 uppercase">
              <span>SUB-100MS INTERACTION</span>
              <span>ACCESSIBLE UI</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function CinematicApproach() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const idx = Math.min(
      LAYERS.length - 1,
      Math.max(0, Math.floor(latest * LAYERS.length)),
    );
    setActiveStep(idx);
  });

  const activeLayer = LAYERS[activeStep];

  return (
    <section
      id="approach"
      ref={sectionRef}
      className="relative min-h-[240vh] scroll-mt-24 bg-cinema-ink text-white desktop:min-h-[260vh]"
    >
      {/* MOBILE / TABLET STICKY VIEW: Heading top -> Floating 3D isometric center -> Progress hairline + active stage bottom */}
      <div className="sticky top-0 flex h-[100svh] flex-col justify-between overflow-hidden px-5 pt-24 pb-16 tablet:px-10 desktop:hidden">
        <div>
          <h2 className="font-geist text-[clamp(38px,10.5vw,54px)] leading-[1.02] font-semibold tracking-[-0.04em] text-white">
            Beyond the
            <br />
            code.
          </h2>
        </div>

        {/* Pure floating 3D isometric stack (no boxed border on phone) */}
        <div
          className="relative my-auto flex flex-1 items-center justify-center"
          onClick={() => setActiveStep((prev) => (prev + 1) % LAYERS.length)}
        >
          <IsometricStack activeStep={activeStep} mobile />
        </div>

        {/* Bottom hairline progress + single active stage headline */}
        <div className="pt-4">
          <div className="h-[1.5px] w-full overflow-hidden bg-white/15">
            <motion.div
              className="h-full bg-[#d6dce6]"
              animate={{ width: `${((activeStep + 1) / LAYERS.length) * 100}%` }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <div className="mt-4 flex items-baseline justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.h3
                key={activeLayer.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="font-geist text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] text-white"
              >
                {activeLayer.headline}
              </motion.h3>
            </AnimatePresence>

            <span className="shrink-0 font-mono-code text-[11px] text-[#d6dce6] tabular-nums">
              0{activeStep + 1} / 0{LAYERS.length}
            </span>
          </div>
        </div>
      </div>

      {/* DESKTOP STICKY 2-COLUMN VIEW */}
      <div className="mx-auto hidden max-w-[1640px] desktop:sticky desktop:top-0 desktop:flex desktop:min-h-screen desktop:flex-col desktop:justify-center desktop:px-12 desktop:py-16">
        <SectionRule left="Approach" right="System architecture" dot />

        <div className="grid grid-cols-12 items-center gap-12">
          {/* Left: Narrative heading + 4 interactive / scroll-linked statements */}
          <div className="col-span-5">
            <h2 className="font-geist text-[clamp(36px,4.5vw,68px)] leading-[1.04] font-normal tracking-[-0.04em] text-white">
              Beyond the code.
            </h2>

            <div className="mt-10 flex flex-col">
              {LAYERS.map((layer, idx) => {
                const active = idx === activeStep;
                const unlocked = idx <= activeStep;

                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={cn(
                      "group w-full cursor-pointer border-t py-5 text-left transition-all duration-300",
                      active
                        ? "border-cinema-sage pl-4"
                        : "border-white/12 pl-0 hover:border-white/30",
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span
                        className={cn(
                          "font-geist text-[clamp(22px,2vw,30px)] leading-[1.15] font-medium tracking-[-0.03em] transition-colors",
                          active
                            ? "text-white"
                            : unlocked
                              ? "text-white/75"
                              : "text-white/40 group-hover:text-white/70",
                        )}
                      >
                        {layer.headline}
                      </span>
                      <span
                        className={cn(
                          "font-mono-code text-[11px] tabular-nums",
                          active ? "text-cinema-mint" : "text-white/40",
                        )}
                      >
                        0{idx + 1}
                      </span>
                    </div>

                    <motion.div
                      initial={false}
                      animate={{
                        height: active ? "auto" : 0,
                        opacity: active ? 1 : 0,
                      }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="mt-2.5 max-w-[46ch] text-[15px] leading-[1.55] text-white/75">
                        {layer.detail}
                      </p>
                    </motion.div>
                  </button>
                );
              })}
            </div>

            <p className="mt-6 border-t border-white/12 pt-5 text-[14px] leading-[1.6] text-white/65">
              Every engagement connects backend APIs, applied AI, cloud infrastructure
              and client interfaces into one coherent system.
            </p>
          </div>

          {/* Right: Interactive 4-layer 3D isometric exploded system diagram */}
          <div className="relative col-span-7 flex min-h-[560px] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#0b0c0f] p-8">
            {/* Top-left live layer readout */}
            <div className="absolute top-5 left-5 z-20 flex items-center gap-2 rounded-md bg-[#0b0c0f]/85 px-2.5 py-1 font-mono-code text-[11px] tracking-[0.06em] text-cinema-mint uppercase backdrop-blur-xs">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-cinema-mint"
              />
              <span>{activeLayer.layerTag}</span>
            </div>

            {/* Step selector pills for quick inspection */}
            <div className="absolute right-5 bottom-5 z-20 flex items-center gap-1.5">
              {LAYERS.map((layer, idx) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  aria-label={`Inspect ${layer.headline}`}
                  className={cn(
                    "h-2 cursor-pointer rounded-full transition-all duration-300",
                    idx === activeStep
                      ? "w-7 bg-cinema-mint"
                      : "w-2 bg-white/25 hover:bg-white/50",
                  )}
                />
              ))}
            </div>

            <IsometricStack activeStep={activeStep} />
          </div>
        </div>
      </div>
    </section>
  );
}
