"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { H2, H4, Body16, Body18 } from "@/components/ui/typography";
import { RevealBlock } from "@/components/ui/RevealBlock";
import { SPRING_LIST, listStagger } from "@/lib/motion/presets";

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
    }, 450);
  }

  return (
    <section
      id="pricing"
      aria-label="Pricing"
      className="mx-auto max-w-[1180px] px-5 py-20 tablet:px-10 desktop:px-5"
    >
      <div className="mb-12 flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between">
        <H2 reveal trigger="inView">
          Pricing
        </H2>
        <Body18 className="max-w-[46ch] text-black/70">
          Transparent project engagements starting at $5,000. Final scope,
          milestones, and pricing are confirmed after technical discovery.
        </Body18>
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-[1fr_1.12fr_1fr]">
        {PRICING_TIERS.map((tier, i) => {
          const featured = Boolean(tier.featured);
          return (
            <RevealBlock
              key={tier.id}
              y={18}
              transition={{ ...SPRING_LIST, delay: listStagger(i) }}
              className="h-full"
            >
              <article
                className={`flex h-full flex-col justify-between rounded-2xl p-6 tablet:p-8 ${
                  featured
                    ? "bg-black text-cream"
                    : "border border-black/15 bg-cream text-black"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <H4 as="h3" className={featured ? "text-cream" : "text-black"}>
                      {tier.name}
                    </H4>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium tabular-nums ${
                        featured
                          ? "bg-cream/12 text-cream"
                          : "bg-black/6 text-black/75"
                      }`}
                    >
                      {tier.timeline}
                    </span>
                  </div>

                  <div
                    className={`mt-6 border-b pb-6 ${
                      featured ? "border-cream/15" : "border-black/10"
                    }`}
                  >
                    <p
                      className={`text-[12px] font-medium ${
                        featured ? "text-cream/70" : "text-black/65"
                      }`}
                    >
                      {tier.priceNote}
                    </p>
                    <p className="mt-1 font-archivo text-[34px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
                      {tier.price}
                    </p>
                    <Body16
                      className={`mt-4 max-w-[42ch] ${
                        featured ? "text-cream/80" : "text-black/70"
                      }`}
                    >
                      {tier.summary}
                    </Body16>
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
                          className={`mt-1 shrink-0 ${
                            featured ? "text-red" : "text-black"
                          }`}
                        />
                        <span className={featured ? "text-cream/90" : "text-black/85"}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-2">
                  <button
                    type="button"
                    onClick={() => selectTier(tier)}
                    className={`group inline-flex w-full cursor-pointer items-center justify-between rounded-xl px-5 py-3.5 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      featured
                        ? "bg-cream text-black hover:bg-cream/90 focus-visible:outline-cream"
                        : "bg-black text-cream hover:bg-black/88 focus-visible:outline-black"
                    }`}
                  >
                    <span>{tier.cta}</span>
                    <ArrowUpRight
                      size={17}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>
                </div>
              </article>
            </RevealBlock>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col gap-2 border-t border-black/10 pt-6 text-[14px] text-black/70 tablet:flex-row tablet:items-center tablet:justify-between">
        <p>
          Every engagement begins with a free 30-minute technical discovery call
          and a written milestone proposal.
        </p>
        <p className="tabular-nums text-black/65">
          All estimates in USD · Milestone-based billing
        </p>
      </div>
    </section>
  );
}
