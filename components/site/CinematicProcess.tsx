"use client";

import { useRef } from "react";
import { motion, useScroll } from "motion/react";
import { SectionRule } from "@/components/site/SectionRule";
import { ScrollColorText } from "@/components/ui/ScrollColorText";

type ProcessStep = {
  id: "discover" | "architect" | "validate" | "deliver";
  title: string;
  subtitle: string;
  description: string;
};

const PROCESS_STEPS: ProcessStep[] = [
  {
    id: "discover",
    title: "Discover",
    subtitle: "Understand & define.",
    description:
      "Explore the problem, audit workflows and edge cases, and establish a clear technical direction before writing code.",
  },
  {
    id: "architect",
    title: "Architect",
    subtitle: "Structure & design.",
    description:
      "Translate requirements into typed API contracts, resilient data models, and cohesive interfaces that scale cleanly.",
  },
  {
    id: "validate",
    title: "Validate",
    subtitle: "Build & refine.",
    description:
      "Ship working weekly milestones with automated tests, real staging previews, and tight feedback loops.",
  },
  {
    id: "deliver",
    title: "Deliver",
    subtitle: "Deploy & evolve.",
    description:
      "Launch on production cloud infrastructure with CI/CD, observability, and clean handoff as the product grows.",
  },
];

// Deterministic sweeping diagonal contour lines (bottom-left to top-right)
const WAVE_LINES = Array.from({ length: 26 }, (_, i) => {
  const offset = -140 + i * 19;
  return {
    id: i,
    d: `M ${offset} 220 C ${offset + 70} 150, ${offset + 95} 75, ${offset + 185} -20`,
  };
});

function AnimatedProcessGlyph({ id }: { id: ProcessStep["id"] }) {
  if (id === "discover") {
    // 12-petal geometric compass/daisy continuously rotating
    const petals = Array.from({ length: 12 }, (_, i) => i * 30);
    return (
      <motion.svg
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
        className="h-14 w-14 text-white"
      >
        <circle cx="32" cy="32" r="5" />
        {petals.map((deg) => (
          <ellipse
            key={deg}
            cx="32"
            cy="17"
            rx="3.2"
            ry="9.5"
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
      </motion.svg>
    );
  }

  if (id === "architect") {
    // Interlocking 3-ring Venn diagram breathing & gently orbiting
    return (
      <motion.svg
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
        className="h-14 w-14 text-white"
      >
        <motion.circle
          cx="32"
          cy="24"
          r="11.5"
          animate={{ cy: [24, 22.5, 24] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.circle
          cx="24.5"
          cy="37"
          r="11.5"
          animate={{ cx: [24.5, 23.2, 24.5] }}
          transition={{
            duration: 3.6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.4,
          }}
        />
        <motion.circle
          cx="39.5"
          cy="37"
          r="11.5"
          animate={{ cx: [39.5, 40.8, 39.5] }}
          transition={{
            duration: 3.6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.8,
          }}
        />
      </motion.svg>
    );
  }

  if (id === "validate") {
    // Precision dial gauge with live sweeping needle
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-14 w-14 text-white"
      >
        <path d="M12 43a21 21 0 1 1 40 0l-6 4a15 15 0 0 0-28 0l-6-4Z" />
        {/* Dial ticks */}
        <line x1="32" y1="20" x2="32" y2="24" />
        <line x1="19" y1="26" x2="22" y2="29" />
        <line x1="45" y1="26" x2="42" y2="29" />
        <line x1="15" y1="36" x2="19" y2="36" />
        <line x1="49" y1="36" x2="45" y2="36" />
        {/* Animated sweeping needle */}
        <motion.line
          x1="32"
          y1="38"
          x2="42"
          y2="25"
          strokeWidth="2"
          style={{ originX: "32px", originY: "38px" }}
          animate={{ rotate: [-52, 24, -18, 34, -52] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <circle cx="32" cy="38" r="2.6" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Deliver: dual interlocking speech/deploy frames gently floating
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-14 w-14 text-white"
    >
      <motion.path
        d="M14 18h24v18H26l-6 5v-5h-6V18Z"
        animate={{ y: [0, -2.5, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M28 28h22v18h-5v5l-6-5H28V28Z"
        animate={{ y: [0, 2.5, 0] }}
        transition={{
          duration: 3.4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.4,
        }}
      />
    </svg>
  );
}

function FlowingWavePanel({
  id,
  delayIndex,
}: {
  id: ProcessStep["id"];
  delayIndex: number;
}) {
  return (
    <div className="relative flex aspect-[1.48/1] w-full items-center justify-center overflow-hidden bg-[#0f1116]">
      {/* Animated flowing diagonal contour waves */}
      <motion.svg
        viewBox="0 0 320 216"
        preserveAspectRatio="none"
        aria-hidden="true"
        animate={{ x: [0, 19, 0] }}
        transition={{
          duration: 7 + delayIndex * 0.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -inset-x-6 inset-y-0 h-full w-[calc(100%+48px)] text-white/[0.18] transition-colors duration-500 group-hover:text-[#d6dce6]/35"
      >
        {WAVE_LINES.map((line) => (
          <path
            key={line.id}
            d={line.d}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        ))}
      </motion.svg>

      {/* Subtle radial obsidian vignette behind icon so wireframe reads crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(13,14,17,0.72)_0%,rgba(13,14,17,0.18)_48%,rgba(13,14,17,0.55)_100%)]"
      />

      {/* Centered live animated wireframe glyph */}
      <div className="relative z-10 transition-transform duration-300 group-hover:scale-110">
        <AnimatedProcessGlyph id={id} />
      </div>
    </div>
  );
}

export function CinematicProcess() {
  const headingRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: headingRef,
    offset: ["start 0.9", "end 0.5"],
  });

  return (
    <section id="process" className="scroll-mt-24 bg-cinema-ink text-white">
      <div className="mx-auto max-w-[1640px] px-5 py-20 tablet:px-10 tablet:py-28 desktop:px-12 desktop:py-32">
        <SectionRule left="My process" right="The methodology" dot />

        <div ref={headingRef} className="mb-14 max-w-[980px] tablet:mb-20">
          <ScrollColorText
            text="From complex ideas to dependable digital systems."
            progress={scrollYProgress}
            range={[0, 1]}
            highlights={["dependable digital systems."]}
            className="font-geist text-[clamp(34px,4.5vw,70px)] leading-[1.06] font-normal tracking-[-0.04em] text-balance"
          />
        </div>

        {/* 2x2 Borderless Flowing-Wave Editorial Grid */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-12 desktop:grid-cols-2 desktop:gap-x-12 desktop:gap-y-14">
          {PROCESS_STEPS.map((step, idx) => (
            <motion.article
              key={step.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group grid grid-cols-1 items-center gap-6 tablet:grid-cols-12 tablet:gap-8"
            >
              {/* Left animated flowing diagonal contour wave canvas */}
              <div className="tablet:col-span-6">
                <FlowingWavePanel id={step.id} delayIndex={idx} />
              </div>

              {/* Right clean stacked typography */}
              <div className="flex flex-col justify-center tablet:col-span-6">
                <h3 className="font-geist text-[24px] leading-[1.15] font-medium tracking-[-0.025em] text-white tablet:text-[26px]">
                  {step.title}
                </h3>
                <p className="mt-0.5 font-geist text-[22px] leading-[1.18] font-normal tracking-[-0.025em] text-white/45 tablet:text-[24px]">
                  {step.subtitle}
                </p>
                <p className="mt-4 max-w-[34ch] font-mono-code text-[11px] leading-[1.65] tracking-[0.03em] text-white/62 uppercase">
                  {step.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
