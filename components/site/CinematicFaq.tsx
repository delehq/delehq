"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence, useScroll } from "motion/react";
import { Plus } from "lucide-react";
import { SectionRule } from "@/components/site/SectionRule";
import { ScrollColorText } from "@/components/ui/ScrollColorText";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "What types of projects does DeleDev typically take on?",
    a: "I focus on scalable backend APIs, applied AI systems such as grounded assistants and workflow automation, and cloud infrastructure modernization. I also build custom web and mobile applications and integrate fintech and payment workflows for growing businesses.",
  },
  {
    q: "How does a typical project kick off?",
    a: "We start with a focused 30-minute technical discovery call to map your business workflows, integrations, and constraints. Within 48 hours you receive a clear written proposal with architecture notes, weekly milestones, and fixed pricing.",
  },
  {
    q: "Do we own 100% of the source code and cloud infrastructure?",
    a: "Yes. Every repository, database schema, cloud account configuration, and deployment pipeline is built inside your organization's accounts with full IP ownership and clean handoff documentation.",
  },
  {
    q: "Can you integrate with our existing systems or modernize a legacy stack?",
    a: "Absolutely. Many engagements involve auditing slow or brittle legacy platforms, building clean API bridges, automating manual back-office processes, or incrementally migrating services without operational downtime.",
  },
  {
    q: "How do you communicate across time zones during a build?",
    a: "We work with clients globally using structured weekly milestone demos, async progress summaries, live staging links, and direct Slack or email communication so you always see working software—not status slides.",
  },
];

export function CinematicFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const headingRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: headingRef,
    offset: ["start 0.9", "end 0.5"],
  });

  return (
    <section id="faq" className="scroll-mt-24 bg-cinema-ink text-white">
      <div className="mx-auto max-w-[1640px] px-5 py-20 tablet:px-10 tablet:py-28 desktop:px-12 desktop:py-32">
        <SectionRule left="The FAQ" right="The answers" dot />

        <div ref={headingRef} className="mb-14 max-w-[900px] tablet:mb-20">
          <ScrollColorText
            text="A few things you might want to know."
            progress={scrollYProgress}
            range={[0, 1]}
            highlights={["want to know."]}
            className="font-geist text-[clamp(34px,4.4vw,68px)] leading-[1.06] font-normal tracking-[-0.04em] text-balance"
          />
        </div>

        <div className="grid grid-cols-1 gap-12 desktop:grid-cols-12 desktop:gap-12">
          {/* Left architectural visual card */}
          <div className="desktop:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0b0c0f]">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[radial-gradient(ellipse_at_60%_30%,rgba(214,220,230,0.16),rgba(11,12,15,0.97)_72%)]">
                <svg
                  viewBox="0 0 400 300"
                  className="h-full w-full"
                  aria-hidden="true"
                >
                  <g stroke="rgba(255,255,255,0.12)" fill="none" strokeWidth="1">
                    <circle cx="200" cy="150" r="108" />
                    <circle cx="200" cy="150" r="74" stroke="#9aa5b4" strokeOpacity="0.48" />
                    <circle cx="200" cy="150" r="40" stroke="#e2e8f0" strokeOpacity="0.72" />
                    <line x1="60" y1="150" x2="340" y2="150" />
                    <line x1="200" y1="24" x2="200" y2="276" />
                  </g>
                  <circle cx="200" cy="150" r="6" fill="#e2e8f0" />
                </svg>
              </div>
              <div className="border-t border-white/10 p-5">
                <p className="font-mono-code text-[11px] leading-[1.6] tracking-[0.05em] text-white/75 uppercase">
                  DIRECT SENIOR ENGINEERING.
                </p>
                <p className="mt-1 font-mono-code text-[11px] leading-[1.6] tracking-[0.05em] text-white/55 uppercase">
                  NO ACCOUNT MANAGERS OR JUNIOR HANDOFFS — YOU WORK DIRECTLY
                  WITH THE ARCHITECT SHIPPING YOUR SYSTEM.
                </p>
              </div>
            </div>
          </div>

          {/* Right hairline accordion */}
          <div className="border-t border-white/14 desktop:col-span-8">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="border-b border-white/14">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left"
                  >
                    <span className="font-geist text-[clamp(18px,1.7vw,24px)] leading-[1.25] font-medium tracking-[-0.02em] text-white transition-colors group-hover:text-cinema-mint">
                      {item.q}
                    </span>
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/18 text-white/80 transition-all duration-300",
                        isOpen && "rotate-45 border-cinema-mint bg-cinema-sage text-cinema-deep",
                      )}
                    >
                      <Plus size={16} aria-hidden="true" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[66ch] pb-6 text-[16px] leading-[1.65] text-white/75">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
