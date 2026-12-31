"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { SectionRule } from "@/components/site/SectionRule";
import { RollingText } from "@/components/ui/RollingText";
import { MobileSlideTrack } from "@/components/ui/MobileSlideTrack";
import { cn } from "@/lib/utils";

export const PRICING_SELECT_EVENT = "deledev:select-pricing";

export type PricingTier = {
  id: string;
  name: string;
  price: string;
  priceNote: string;
  timeline: string;
  summary: string;
  deliverables: string[];
  cta: string;
  featured?: boolean;
};

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "focused-build",
    name: "Focused Build",
    price: "$5,000+",
    priceNote: "Starting from",
    timeline: "2–4 weeks",
    summary:
      "For focused web applications, backend APIs, MVPs, and targeted business process automation.",
    deliverables: [
      "Custom web app or production MVP",
      "Backend API & third-party integrations",
      "Workflow automation & clean data model",
      "Production cloud deployment & handoff",
    ],
    cta: "Start a Focused Build",
  },
  {
    id: "full-platform",
    name: "Full Platform & AI",
    price: "$12,000+",
    priceNote: "Starting from",
    timeline: "4–8 weeks",
    summary:
      "End-to-end engineering for production web or mobile platforms with custom AI integrations and cloud infrastructure.",
    deliverables: [
      "Full-stack web or mobile application",
      "Scalable backend, auth & database architecture",
      "Production AI agents & business automation",
      "CI/CD, observability & cloud DevOps setup",
      "30-day post-launch engineering support",
    ],
    cta: "Scope a Full Platform",
    featured: true,
  },
  {
    id: "enterprise-partner",
    name: "Enterprise & Partner",
    price: "Custom",
    priceNote: "Milestone or retainer",
    timeline: "8+ weeks",
    summary:
      "For software modernization, multi-system architecture, and dedicated senior engineering capacity.",
    deliverables: [
      "Legacy architecture audit & modernization",
      "High-throughput APIs & cloud migration",
      "Dedicated weekly engineering milestones",
      "Direct technical leadership & advisory",
    ],
    cta: "Discuss Custom Scope",
  },
];

export function PricingSection() {
  function selectTier(tier: PricingTier) {
    window.dispatchEvent(
      new CustomEvent(PRICING_SELECT_EVENT, {
        detail: {
          name: tier.name,
          price: tier.price,
          timeline: tier.timeline,
        },
      }),
    );
    const contact = document.getElementById("contact");
    if (contact) {
      contact.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.setTimeout(() => {
      document.getElementById("name")?.focus({ preventScroll: true });
    }, 650);
  }

  return (
    <section
      id="pricing"
      aria-label="Pricing"
      className="scroll-mt-24 bg-cinema-ink text-white"
    >
      <div className="mx-auto max-w-[1640px] px-5 py-20 tablet:px-10 tablet:py-28 desktop:px-12 desktop:py-32">
        <SectionRule left="Pricing" right="Transparent scope" dot />

        <div className="mb-14 flex flex-col gap-5 desktop:flex-row desktop:items-end desktop:justify-between">
          <h2 className="font-geist text-[clamp(36px,4.5vw,68px)] leading-[1.04] font-normal tracking-[-0.04em] text-white">
            Engagements built for outcomes.
          </h2>
          <p className="max-w-[46ch] text-[16px] leading-[1.6] text-white/70">
            Transparent project engagements starting at $5,000. Final scope,
            milestones, and pricing are confirmed after technical discovery.
          </p>
        </div>

        <MobileSlideTrack
          ariaLabel="Pricing tiers"
          desktopGridClassName="tablet:grid-cols-1 tablet:gap-5 desktop:grid-cols-[1fr_1.12fr_1fr]"
        >
          {PRICING_TIERS.map((tier) => {
            const featured = Boolean(tier.featured);

            return (
              <article
                key={tier.id}
                className={cn(
                  "flex h-full flex-col justify-between rounded-2xl p-6 text-white tablet:p-8",
                  featured
                    ? "border border-cinema-sage/45 bg-[#1d212b]"
                    : "border border-white/12 bg-cinema-surface",
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-geist text-[24px] leading-[1.15] font-medium tracking-[-0.03em] text-white">
                      {tier.name}
                    </h3>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-3 py-1 font-mono-code text-[11px] font-medium tabular-nums",
                        featured
                          ? "bg-cinema-sage/18 text-cinema-sage"
                          : "bg-white/10 text-white/80",
                      )}
                    >
                      {tier.timeline}
                    </span>
                  </div>

                  <div
                    className={cn(
                      "mt-6 border-b pb-6",
                      featured ? "border-white/18" : "border-white/12",
                    )}
                  >
                    <p className="font-mono-code text-[11px] tracking-[0.05em] text-white/65 uppercase">
                      {tier.priceNote}
                    </p>
                    <p className="mt-1.5 font-geist text-[40px] leading-none font-medium tracking-[-0.04em] text-white tabular-nums">
                      {tier.price}
                    </p>
                    <p className="mt-4 max-w-[42ch] text-[15px] leading-[1.55] text-white/75">
                      {tier.summary}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {tier.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[14px] leading-[1.5]"
                      >
                        <Check
                          size={16}
                          aria-hidden="true"
                          className={cn(
                            "mt-0.5 shrink-0",
                            featured ? "text-white" : "text-cinema-sage",
                          )}
                        />
                        <span className="text-white/85">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-2">
                  <button
                    type="button"
                    onClick={() => selectTier(tier)}
                    className={cn(
                      "group inline-flex h-[48px] w-full cursor-pointer items-center justify-between rounded-[9px] px-5 text-[14px] font-semibold transition-colors",
                      featured
                        ? "bg-cinema-sage text-cinema-deep hover:bg-white"
                        : "border border-white/18 bg-white/[0.06] text-white hover:border-cinema-sage hover:bg-cinema-sage hover:text-cinema-deep",
                    )}
                  >
                    <RollingText>{tier.cta}</RollingText>
                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </MobileSlideTrack>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/12 pt-6 text-[14px] text-white/70 tablet:flex-row tablet:items-center tablet:justify-between">
          <p>
            Every engagement begins with a free 30-minute technical discovery
            call and a written milestone proposal.
          </p>
          <p className="font-mono-code text-[12px] text-white/65 tabular-nums">
            ALL ESTIMATES IN USD · MILESTONE-BASED BILLING
          </p>
        </div>
      </div>
    </section>
  );
}
