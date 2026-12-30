"use client";

import { useRef } from "react";
import { motion, useScroll } from "motion/react";
import { SectionRule } from "@/components/site/SectionRule";
import { ScrollColorText } from "@/components/ui/ScrollColorText";

type ProcessStep = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
};

const PROCESS_STEPS: ProcessStep[] = [
  {
    id: "discover",
    title: "Discover",
    subtitle: "Scope & system blueprint",
    description:
      "Audit workflows, edge cases, data boundaries, and delivery milestones before writing a single line of production code.",
  },
  {
    id: "architect",
    title: "Architect",
    subtitle: "Interfaces, APIs & schemas",
    description:
      "Design typed contracts, resilient database models, and clean UI systems so frontend and backend move in lockstep.",
  },
  {
    id: "engineer",
    title: "Engineer",
    subtitle: "Iterative weekly builds",
    description:
      "Ship production-grade code in verifiable sprints with automated tests, AI integrations, and real staging previews.",
  },
  {
    id: "scale",
    title: "Deliver",
    subtitle: "Cloud launch & handoff",
    description:
      "Deploy with CI/CD, observability, security checks, and clean documentation so your team owns a durable platform.",
  },
];

function ProcessSchematic({ id }: { id: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      className="h-full w-full"
      aria-hidden="true"
    >
      {/* Crisp architectural schematic grid */}
      <g stroke="rgba(255,255,255,0.08)" strokeWidth="1">
        <line x1="0" y1="55" x2="220" y2="55" />
        <line x1="0" y1="110" x2="220" y2="110" />
        <line x1="0" y1="165" x2="220" y2="165" />
        <line x1="55" y1="0" x2="55" y2="220" />
        <line x1="110" y1="0" x2="110" y2="220" />
        <line x1="165" y1="0" x2="165" y2="220" />
      </g>

      {id === "discover" && (
        <motion.g
          stroke="#ffffff"
          fill="none"
          strokeWidth="1.5"
          initial={{ pathLength: 0.2, opacity: 0.6 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <circle cx="110" cy="110" r="62" strokeOpacity="0.35" />
          <circle cx="110" cy="110" r="36" stroke="#9aa5b4" />
          <line x1="110" y1="30" x2="110" y2="190" strokeOpacity="0.45" />
          <line x1="30" y1="110" x2="190" y2="110" strokeOpacity="0.45" />
          <circle cx="110" cy="110" r="6" fill="#e2e8f0" stroke="none" />
        </motion.g>
      )}

      {id === "architect" && (
        <motion.g
          stroke="#ffffff"
          fill="none"
          strokeWidth="1.5"
          initial={{ opacity: 0.6 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8 }}
        >
          <rect x="44" y="46" width="132" height="44" rx="8" stroke="#9aa5b4" />
          <rect x="44" y="130" width="58" height="44" rx="8" strokeOpacity="0.7" />
          <rect x="118" y="130" width="58" height="44" rx="8" strokeOpacity="0.7" />
          <path d="M110 90 V112 M73 112 H147 M73 112 V130 M147 112 V130" stroke="#e2e8f0" />
        </motion.g>
      )}

      {id === "engineer" && (
        <motion.g
          stroke="#ffffff"
          fill="none"
          strokeWidth="1.5"
          initial={{ opacity: 0.6 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8 }}
        >
          <path d="M78 78 L46 110 L78 142" stroke="#e2e8f0" strokeWidth="2" />
          <path d="M142 78 L174 110 L142 142" stroke="#e2e8f0" strokeWidth="2" />
          <line x1="122" y1="68" x2="98" y2="152" stroke="#9aa5b4" strokeWidth="1.8" />
        </motion.g>
      )}

      {id === "scale" && (
        <motion.g
          stroke="#ffffff"
          fill="none"
          strokeWidth="1.5"
          initial={{ opacity: 0.6 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8 }}
        >
          <path
            d="M42 158 L84 126 L122 138 L178 68"
            stroke="#e2e8f0"
            strokeWidth="2"
          />
          <polyline points="154,68 178,68 178,92" stroke="#e2e8f0" strokeWidth="2" />
          <circle cx="84" cy="126" r="4" fill="#9aa5b4" stroke="none" />
          <circle cx="122" cy="138" r="4" fill="#9aa5b4" stroke="none" />
          <line x1="42" y1="176" x2="178" y2="176" strokeOpacity="0.35" />
        </motion.g>
      )}
    </svg>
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
            text="From complex requirements to dependable production software."
            progress={scrollYProgress}
            range={[0, 1]}
            highlights={["production software."]}
            className="font-geist text-[clamp(34px,4.5vw,70px)] leading-[1.06] font-normal tracking-[-0.04em] text-balance"
          />
        </div>

        {/* 2x2 Architectural Methodology Grid */}
        <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
          {PROCESS_STEPS.map((step) => (
            <article
              key={step.id}
              className="group grid grid-cols-1 overflow-hidden rounded-2xl border border-white/12 bg-cinema-surface transition-colors hover:border-white/25 tablet:grid-cols-12"
            >
              {/* Left geometric blueprint panel */}
              <div className="relative flex min-h-[190px] items-center justify-center border-b border-white/10 bg-[#0b0c0f] p-4 tablet:col-span-5 tablet:min-h-[240px] tablet:border-r tablet:border-b-0">
                <div className="h-[180px] w-[180px] overflow-hidden rounded-xl border border-white/8">
                  <ProcessSchematic id={step.id} />
                </div>
              </div>

              {/* Right narrative copy */}
              <div className="flex flex-col justify-between p-6 tablet:col-span-7 tablet:p-8">
                <div>
                  <h3 className="font-geist text-[clamp(24px,2.2vw,32px)] leading-[1.1] font-medium tracking-[-0.03em] text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[15px] text-cinema-sage">
                    {step.subtitle}
                  </p>
                </div>

                <p className="mt-8 font-mono-code text-[12px] leading-[1.65] tracking-[0.03em] text-white/70 uppercase">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
