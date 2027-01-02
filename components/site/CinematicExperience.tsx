"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import { SectionRule } from "@/components/site/SectionRule";
import { MarqueeStrip } from "@/components/site/MarqueeStrip";
import { RollingText } from "@/components/ui/RollingText";
import { cn } from "@/lib/utils";

type ExperienceItem = {
  id: string;
  company: string;
  role: string;
  location: string | null;
  start_date: string;
  end_date: string | null;
  description: string | null;
};

type ServiceItem = {
  id: string;
  title: string;
  description: string;
};

type SkillGroup = {
  category: string;
  items: { id: string; name: string }[];
};

type CinematicExperienceProps = {
  experience: ExperienceItem[];
  services: ServiceItem[];
  skills: SkillGroup[];
  resumeUrl: string | null;
};

function formatYearMonth(date: string | null) {
  if (!date) return "Present";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function conciseFilterLabel(category: string): string {
  const key = category.toLowerCase();
  if (key.includes("ai") || key.includes("ml")) return "AI & Data";
  if (key.includes("arch")) return "Architecture";
  if (key.includes("cloud") || key.includes("devops")) return "Cloud";
  if (key.includes("data") || key.includes("db")) return "Data";
  if (key.includes("lang")) return "Languages";
  if (key.includes("pay") || key.includes("fin")) return "Fintech";
  if (key.includes("front")) return "Frontend";
  if (key.includes("back")) return "Backend";
  if (key.includes("mob")) return "Mobile";
  return category;
}

type CapabilityMeta = {
  lead: string;
  tags: string[];
  image: string;
  imageAlt: string;
};

const CAPABILITY_FALLBACKS: CapabilityMeta[] = [
  {
    lead: "Architecture built to endure.",
    tags: ["C# & ASP.NET CORE", "NESTJS & TYPESCRIPT", "GO & PYTHON", "REST & GRAPHQL"],
    image: "/images/capabilities/backend.webp",
    imageAlt: "Minimalist obsidian stone and steel-cobalt architectural totem representing backend systems",
  },
  {
    lead: "Precision financial rails.",
    tags: ["MULTI-CURRENCY", "SUBSCRIPTIONS", "PAYMENT GATEWAYS", "PAYOUT LEDGERS"],
    image: "/images/capabilities/fintech.webp",
    imageAlt: "Minimalist brushed aluminum slabs, obsidian cylinder, and cobalt ceramic disc representing fintech systems",
  },
  {
    lead: "Cloud engineering for dependable delivery.",
    tags: ["AWS & AZURE", "CLOUDFLARE", "DOCKER & K8S", "CI/CD PIPELINES"],
    image: "/images/capabilities/cloud.webp",
    imageAlt: "Minimalist interlocking dark slate blocks and frosted ice-blue glass prisms representing cloud infrastructure",
  },
  {
    lead: "End-to-end execution.",
    tags: ["REACT & NEXT.JS", "ANGULAR", "REACT NATIVE", "FULL-STACK DELIVERY"],
    image: "/images/capabilities/fullstack.webp",
    imageAlt: "Minimalist steel-cobalt desk lamp, monochrome books, and geometric wall relief representing full-stack product delivery",
  },
  {
    lead: "Applied AI for real workflows.",
    tags: ["AI WORKFLOWS", "RAG & LLM INTEGRATION", "RECOMMENDATIONS", "COMPUTER VISION"],
    image: "/images/capabilities/ai.webp",
    imageAlt: "Minimalist polished chrome sphere framed by a matte black ribbon arc representing AI engineering",
  },
];

function getCapabilityMeta(title: string, idx: number): CapabilityMeta {
  const key = title.toLowerCase();
  if (key.includes("backend") || key.includes("api")) return CAPABILITY_FALLBACKS[0];
  if (key.includes("fintech") || key.includes("payment")) return CAPABILITY_FALLBACKS[1];
  if (key.includes("cloud") || key.includes("devops") || key.includes("infra")) return CAPABILITY_FALLBACKS[2];
  if (key.includes("full-stack") || key.includes("full stack") || key.includes("product") || key.includes("frontend") || key.includes("mobile")) {
    return CAPABILITY_FALLBACKS[3];
  }
  if (key.includes("ai") || key.includes("ml") || key.includes("data")) return CAPABILITY_FALLBACKS[4];
  return CAPABILITY_FALLBACKS[idx % CAPABILITY_FALLBACKS.length];
}

// Bold 2.4px-stroke architectural line-art icons per technology.
// Every primitive sets pathLength={1} so CSS stroke-dashoffset draws the entire
// icon line-by-line on scroll into view AND replays crisply on tile hover.
function ToolLineGlyph({ name, category }: { name: string; category: string }) {
  const key = name.toLowerCase();
  const cat = category.toLowerCase();

  const renderPaths = () => {
    if (key.includes("react")) {
      return (
        <>
          <ellipse pathLength={1} cx="24" cy="24" rx="18" ry="7.2" />
          <ellipse pathLength={1} cx="24" cy="24" rx="18" ry="7.2" transform="rotate(60 24 24)" />
          <ellipse pathLength={1} cx="24" cy="24" rx="18" ry="7.2" transform="rotate(-60 24 24)" />
          <circle pathLength={1} cx="24" cy="24" r="2.6" fill="currentColor" stroke="none" />
        </>
      );
    }
    if (key.includes("next")) {
      return (
        <>
          <circle pathLength={1} cx="24" cy="24" r="17" />
          <path pathLength={1} d="M17 31V17L32 34" />
          <line pathLength={1} x1="30" y1="17" x2="30" y2="26" />
        </>
      );
    }
    if (key.includes("graphql")) {
      return (
        <>
          <polygon pathLength={1} points="24,7 39,15.5 39,32.5 24,41 9,32.5 9,15.5" />
          <polygon pathLength={1} points="24,9 37.5,31.5 10.5,31.5" />
          <circle pathLength={1} cx="24" cy="7" r="2.4" fill="currentColor" stroke="none" />
          <circle pathLength={1} cx="39" cy="15.5" r="2.4" fill="currentColor" stroke="none" />
          <circle pathLength={1} cx="39" cy="32.5" r="2.4" fill="currentColor" stroke="none" />
          <circle pathLength={1} cx="24" cy="41" r="2.4" fill="currentColor" stroke="none" />
          <circle pathLength={1} cx="9" cy="32.5" r="2.4" fill="currentColor" stroke="none" />
          <circle pathLength={1} cx="9" cy="15.5" r="2.4" fill="currentColor" stroke="none" />
        </>
      );
    }
    if (key.includes("docker")) {
      return (
        <>
          <rect pathLength={1} x="11" y="19" width="6" height="5" />
          <rect pathLength={1} x="18" y="19" width="6" height="5" />
          <rect pathLength={1} x="25" y="19" width="6" height="5" />
          <rect pathLength={1} x="18" y="13" width="6" height="5" />
          <rect pathLength={1} x="25" y="13" width="6" height="5" />
          <path pathLength={1} d="M7 25H37C36 33 30 37 21 37C12 37 7 32 7 25Z" />
          <path pathLength={1} d="M37 25C39.5 24 41 22 41 19" />
        </>
      );
    }
    if (key.includes("kubernetes")) {
      return (
        <>
          <polygon pathLength={1} points="24,7 38,14 41,29 31,40 17,40 7,29 10,14" />
          <circle pathLength={1} cx="24" cy="24" r="5" />
          <line pathLength={1} x1="24" y1="7" x2="24" y2="19" />
          <line pathLength={1} x1="38" y1="14" x2="28.3" y2="21.5" />
          <line pathLength={1} x1="31" y1="40" x2="26.5" y2="28.4" />
          <line pathLength={1} x1="17" y1="40" x2="21.5" y2="28.4" />
          <line pathLength={1} x1="10" y1="14" x2="19.7" y2="21.5" />
        </>
      );
    }
    if (key.includes("aws") || key.includes("azure") || cat.includes("cloud")) {
      if (key.includes("ci/cd")) {
        return (
          <>
            <circle pathLength={1} cx="15" cy="24" r="7" />
            <circle pathLength={1} cx="33" cy="24" r="7" />
            <path pathLength={1} d="M19 17L24 12L29 17" />
            <path pathLength={1} d="M29 31L24 36L19 31" />
          </>
        );
      }
      return (
        <>
          <path pathLength={1} d="M14 34H35C39.4 34 42 30.8 42 27C42 23.4 39.3 20.6 35.8 20.2C34.5 14.5 29.6 10.5 23.8 10.5C17.4 10.5 12.2 15.5 11.9 21.8C8.5 22.6 6 25.5 6 29C6 31.8 8.3 34 11.2 34H14Z" />
          <line pathLength={1} x1="15" y1="39.5" x2="33" y2="39.5" />
        </>
      );
    }
    if (key.includes("node")) {
      return (
        <>
          <polygon pathLength={1} points="24,7 39,15.5 39,32.5 24,41 9,32.5 9,15.5" />
          <path pathLength={1} d="M19 29V19L29 29V19" />
        </>
      );
    }
    if (key.includes("nest")) {
      return (
        <>
          <path pathLength={1} d="M10 17L24 9L38 17V31L24 39L10 31V17Z" />
          <path pathLength={1} d="M16 21L24 16L32 21V27L24 32L16 27V21Z" />
          <circle pathLength={1} cx="24" cy="24" r="2.5" fill="currentColor" stroke="none" />
        </>
      );
    }
    if (key.includes("typescript")) {
      return (
        <>
          <rect pathLength={1} x="8" y="8" width="32" height="32" rx="6" />
          <path pathLength={1} d="M14.5 21H23M18.8 21V33" />
          <path pathLength={1} d="M33 22.5C32.2 21.4 30.8 21 29.3 21C27.2 21 26 22.1 26 23.7C26 27 33 26.2 33 30C33 31.8 31.5 33 29.2 33C27.4 33 26.1 32.3 25.4 31.2" />
        </>
      );
    }
    if (key.includes("javascript")) {
      return (
        <>
          <rect pathLength={1} x="8" y="8" width="32" height="32" rx="6" />
          <path pathLength={1} d="M21 20V30C21 32 19.8 33 18 33C16.7 33 15.8 32.4 15.2 31.5" />
          <path pathLength={1} d="M33 22.5C32.2 21.4 30.8 21 29.3 21C27.2 21 26 22.1 26 23.7C26 27 33 26.2 33 30C33 31.8 31.5 33 29.2 33C27.4 33 26.1 32.3 25.4 31.2" />
        </>
      );
    }
    if (key.includes("python")) {
      return (
        <>
          <path pathLength={1} d="M24 10H18C14.8 10 14 11.8 14 14.5V19H24V21H12.5C10 21 9 23.2 9 26.5C9 29.8 10.2 32 13 32H16" />
          <path pathLength={1} d="M24 38H30C33.2 38 34 36.2 34 33.5V29H24V27H35.5C38 27 39 24.8 39 21.5C39 18.2 37.8 16 35 16H32" />
          <circle pathLength={1} cx="18.5" cy="14.5" r="1.8" fill="currentColor" stroke="none" />
          <circle pathLength={1} cx="29.5" cy="33.5" r="1.8" fill="currentColor" stroke="none" />
        </>
      );
    }
    if (key.includes("golang") || key === "go") {
      return (
        <>
          <path pathLength={1} d="M9 19H15M7 24H14M10 29H15" />
          <circle pathLength={1} cx="24" cy="24" r="7.5" />
          <path pathLength={1} d="M24 24H31.5" />
          <circle pathLength={1} cx="36.5" cy="24" r="5" />
        </>
      );
    }
    if (key.includes("php")) {
      return (
        <>
          <ellipse pathLength={1} cx="24" cy="24" rx="18" ry="11" />
          <path pathLength={1} d="M18 20L14 24L18 28" />
          <path pathLength={1} d="M30 20L34 24L30 28" />
          <line pathLength={1} x1="25.5" y1="19" x2="22.5" y2="29" />
        </>
      );
    }
    if (key.includes("redis")) {
      return (
        <>
          <polygon pathLength={1} points="24,10 40,18 24,26 8,18" />
          <polyline pathLength={1} points="8,24 24,32 40,24" />
          <polyline pathLength={1} points="8,30 24,38 40,30" />
        </>
      );
    }
    if (key.includes("rabbit")) {
      return (
        <>
          <path pathLength={1} d="M13 10V23H20V10" />
          <path pathLength={1} d="M28 10V23H35V23" />
          <rect pathLength={1} x="11" y="22" width="26" height="16" rx="3" />
          <rect pathLength={1} x="26" y="27" width="6" height="6" rx="1" />
        </>
      );
    }
    if (key.includes("mongo")) {
      return (
        <>
          <path pathLength={1} d="M24 8C24 8 34 17 34 26C34 32 29.5 36.5 24 38C18.5 36.5 14 32 14 26C14 17 24 8 24 8Z" />
          <line pathLength={1} x1="24" y1="15" x2="24" y2="41" />
        </>
      );
    }
    if (key.includes("postgres") || key.includes("mysql") || cat.includes("data")) {
      return (
        <>
          <ellipse pathLength={1} cx="24" cy="13" rx="14" ry="5" />
          <path pathLength={1} d="M10 13V35C10 37.8 16.3 40 24 40C31.7 40 38 37.8 38 35V13" />
          <path pathLength={1} d="M10 20.5C10 23.3 16.3 25.5 24 25.5C31.7 25.5 38 23.3 38 20.5" />
          <path pathLength={1} d="M10 28C10 30.8 16.3 33 24 33C31.7 33 38 30.8 38 28" />
        </>
      );
    }
    if (key.includes("websocket")) {
      return (
        <>
          <path pathLength={1} d="M10 18H36L30 12" />
          <path pathLength={1} d="M38 30H12L18 36" />
          <circle pathLength={1} cx="24" cy="24" r="3" />
        </>
      );
    }
    if (key.includes("micro")) {
      return (
        <>
          <rect pathLength={1} x="9" y="9" width="11" height="11" rx="2.5" />
          <rect pathLength={1} x="28" y="9" width="11" height="11" rx="2.5" />
          <rect pathLength={1} x="9" y="28" width="11" height="11" rx="2.5" />
          <rect pathLength={1} x="28" y="28" width="11" height="11" rx="2.5" />
          <line pathLength={1} x1="20" y1="14.5" x2="28" y2="14.5" />
          <line pathLength={1} x1="14.5" y1="20" x2="14.5" y2="28" />
          <line pathLength={1} x1="33.5" y1="20" x2="33.5" y2="28" />
          <line pathLength={1} x1="20" y1="33.5" x2="28" y2="33.5" />
        </>
      );
    }
    if (key.includes("rest") || key.includes("api") || key.includes("responsive")) {
      return (
        <>
          <rect pathLength={1} x="8" y="11" width="32" height="22" rx="3.5" />
          <line pathLength={1} x1="8" y1="17" x2="40" y2="17" />
          <line pathLength={1} x1="17" y1="38" x2="31" y2="38" />
          <line pathLength={1} x1="24" y1="33" x2="24" y2="38" />
        </>
      );
    }
    if (key.includes("ai") || key.includes("ml") || cat.includes("ai")) {
      return (
        <>
          <path pathLength={1} d="M24 7C25.5 16.5 31.5 22.5 41 24C31.5 25.5 25.5 31.5 24 41C22.5 31.5 16.5 25.5 7 24C16.5 22.5 22.5 16.5 24 7Z" />
          <circle pathLength={1} cx="24" cy="24" r="3" />
        </>
      );
    }
    if (cat.includes("pay") || cat.includes("fin")) {
      if (key.includes("paystack") || key.includes("flutterwave")) {
        return (
          <>
            <line pathLength={1} x1="9" y1="13" x2="39" y2="13" />
            <line pathLength={1} x1="9" y1="20.5" x2="34" y2="20.5" />
            <line pathLength={1} x1="9" y1="28" x2="28" y2="28" />
            <line pathLength={1} x1="9" y1="35.5" x2="20" y2="35.5" />
          </>
        );
      }
      if (key.includes("fx") || key.includes("currency")) {
        return (
          <>
            <circle pathLength={1} cx="24" cy="24" r="15" />
            <path pathLength={1} d="M16 20H32L28 16" />
            <path pathLength={1} d="M32 28H16L20 32" />
          </>
        );
      }
      return (
        <>
          <rect pathLength={1} x="8" y="13" width="32" height="22" rx="4" />
          <line pathLength={1} x1="8" y1="20" x2="40" y2="20" />
          <line pathLength={1} x1="14" y1="28" x2="22" y2="28" />
          <circle pathLength={1} cx="33" cy="28" r="2.2" />
        </>
      );
    }

    return (
      <>
        <path pathLength={1} d="M17 16L9 24L17 32" />
        <path pathLength={1} d="M31 16L39 24L31 32" />
        <line pathLength={1} x1="27" y1="13" x2="21" y2="35" />
      </>
    );
  };

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="tool-glyph-svg h-11 w-11 text-[#e6ebf2] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:text-white tablet:h-[72px] tablet:w-[72px]"
    >
      {renderPaths()}
    </svg>
  );
}

export function CinematicExperience({
  experience,
  services,
  skills,
  resumeUrl,
}: CinematicExperienceProps) {
  const defaultTab = experience.length > 0 ? "experience" : "capabilities";
  const [tab, setTab] = useState<"experience" | "capabilities">(defaultTab);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const toolsGridRef = useRef<HTMLDivElement>(null);
  const [toolsVisible, setToolsVisible] = useState(false);

  useEffect(() => {
    const el = toolsGridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setToolsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const allSkills = skills.flatMap((group) =>
    group.items.map((item) => ({
      ...item,
      category: group.category,
    })),
  );

  const visibleSkills =
    activeCategory === "All"
      ? allSkills
      : allSkills.filter((s) => s.category === activeCategory);

  return (
    <section
      id="experience"
      className="cinema-sage scroll-mt-24 border-y border-white/10 bg-[#1c2028] text-white"
    >
      <div className="mx-auto max-w-[1640px] px-5 pt-20 pb-20 tablet:px-10 tablet:pt-28 tablet:pb-24 desktop:px-12 desktop:pt-32">
        <SectionRule
          tone="sage"
          dot
          left={tab === "experience" ? "My experience" : "My capabilities"}
          right={tab === "experience" ? "The résumé" : "What I engineer"}
        />

        {/* Top segmented switch + Download CV CTA */}
        <div className="mb-12 flex flex-col items-start justify-between gap-5 tablet:mb-16 tablet:flex-row tablet:items-center">
          <div
            role="tablist"
            aria-label="Experience and Capabilities"
            className="inline-flex rounded-[9px] border border-white/12 bg-white/[0.05] p-1"
          >
            {experience.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={tab === "experience"}
                onClick={() => setTab("experience")}
                className={cn(
                  "cursor-pointer rounded-[7px] px-5 py-2.5 text-[14px] font-semibold transition-colors",
                  tab === "experience"
                    ? "bg-cinema-sage text-cinema-deep"
                    : "text-white/70 hover:text-white",
                )}
              >
                Résumé
              </button>
            )}
            {services.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={tab === "capabilities"}
                onClick={() => setTab("capabilities")}
                className={cn(
                  "cursor-pointer rounded-[7px] px-5 py-2.5 text-[14px] font-semibold transition-colors",
                  tab === "capabilities"
                    ? "bg-cinema-sage text-cinema-deep"
                    : "text-white/70 hover:text-white",
                )}
              >
                Capabilities
              </button>
            )}
          </div>

          <div className="hidden flex-wrap items-center gap-3 tablet:flex">
            {resumeUrl ? (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-[44px] items-center gap-2 rounded-[8px] bg-cinema-sage px-5 text-[14px] font-semibold text-cinema-deep transition-colors hover:bg-white"
              >
                <Download size={15} aria-hidden="true" />
                <RollingText>Download résumé</RollingText>
              </a>
            ) : (
              <Link
                href="/about"
                className="group inline-flex h-[44px] items-center gap-2 rounded-[8px] bg-cinema-sage px-5 text-[14px] font-semibold text-cinema-deep transition-colors hover:bg-white"
              >
                <RollingText>Full résumé</RollingText>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        {/* TAB 1: Experience / Résumé rows */}
        {tab === "experience" && experience.length > 0 && (
          <div>
            <div className="border-t border-white/14">
              {experience.map((item) => {
                const bullets = (item.description ?? "")
                  .split("\n")
                  .map((line) => line.replace(/^-\s*/, "").trim())
                  .filter(Boolean);

                return (
                  <article
                    key={item.id}
                    className="grid grid-cols-1 gap-5 border-b border-white/14 py-8 desktop:grid-cols-12 desktop:gap-8 desktop:py-12"
                  >
                    <div className="font-mono-code text-[12px] tracking-[0.04em] text-white/65 uppercase tabular-nums desktop:col-span-3">
                      <p>
                        {formatYearMonth(item.start_date)} —{" "}
                        {formatYearMonth(item.end_date)}
                      </p>
                      {item.location && (
                        <p className="mt-1.5 text-white/45">
                          {item.location}
                        </p>
                      )}
                    </div>

                    <div className="desktop:col-span-5">
                      <p className="font-mono-code text-[12px] font-semibold tracking-[0.06em] text-cinema-sage uppercase">
                        {item.company}
                      </p>
                      <h3 className="mt-2 font-geist text-[clamp(28px,7.5vw,42px)] leading-[1.02] font-medium tracking-[-0.04em] text-white uppercase">
                        {item.role}
                      </h3>
                    </div>

                    <div className="desktop:col-span-4">
                      {bullets.length > 1 ? (
                        <ul className="space-y-2.5 text-[15px] leading-[1.55] text-white/78">
                          {bullets.map((line, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-2.5 h-px w-2.5 shrink-0 bg-white/50"
                              />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      ) : bullets[0] ? (
                        <p className="text-[15px] leading-[1.6] text-white/78">
                          {bullets[0]}
                        </p>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-9 rounded-xl border border-white/14 bg-white/[0.035] p-6">
              <p className="font-mono-code text-[12px] font-semibold tracking-[0.05em] text-cinema-sage uppercase">
                Project experience · 5+ years overall software development
              </p>
              <p className="mt-3 text-[15px] leading-[1.65] text-white/75">
                My documented engineering work spans backend architecture, applied AI and cloud delivery.
                Sonaroid includes a grounded AI research assistant, automated news classification and
                geospatial research services; AEDION includes retrieval and computer-vision integration.
                Other projects include C#/.NET, Go financial services, Angular business workflows and an
                energy-monitoring prototype. The case studies describe the scope of each contribution.
              </p>
              <Link href="/about" className="mt-4 inline-flex items-center gap-2 text-[14px] font-medium text-cinema-sage hover:text-cinema-mint">
                View project experience <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <Link href="/brag-sheet" className="ml-0 mt-4 flex w-fit items-center gap-2 text-[14px] font-medium text-cinema-sage hover:text-cinema-mint tablet:ml-6 tablet:inline-flex">
                Read engineering brag sheet <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {/* Mobile full-width Download résumé CTA positioned cleanly right above Tools */}
            <div className="mt-8 tablet:hidden">
              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[10px] border border-white/15 bg-[#0d0e11] text-[15px] font-semibold text-white transition-colors hover:bg-[#15171c]"
                >
                  <Download size={17} aria-hidden="true" />
                  <span>Download résumé</span>
                </a>
              ) : (
                <Link
                  href="/about"
                  className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[10px] border border-white/15 bg-[#0d0e11] text-[15px] font-semibold text-white transition-colors hover:bg-[#15171c]"
                >
                  <span>Full résumé</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Capabilities / Services 4-column editorial rows with studio imagery */}
        {tab === "capabilities" && services.length > 0 && (
          <div id="services" className="border-t border-white/14">
            {services.map((service, idx) => {
              const meta = getCapabilityMeta(service.title, idx);
              return (
                <article
                  key={service.id}
                  className="group grid grid-cols-1 items-center gap-6 border-b border-white/14 py-10 transition-colors hover:bg-white/[0.03] desktop:grid-cols-12 desktop:gap-8 desktop:px-3 desktop:py-12"
                >
                  {/* Column 1: Oversized /0N index */}
                  <div className="font-geist text-[clamp(28px,2.4vw,38px)] leading-none font-normal tracking-[-0.03em] text-white/75 tabular-nums desktop:col-span-2">
                    /{String(idx + 1).padStart(2, "0")}
                  </div>

                  {/* Column 2: Lead phrase + Bold Uppercase Title + Capability Tag Pills */}
                  <div className="desktop:col-span-4">
                    <p className="text-[13px] font-medium text-white/65">
                      {meta.lead}
                    </p>
                    <h3 className="mt-1.5 font-geist text-[clamp(26px,2.6vw,40px)] leading-[0.98] font-medium tracking-[-0.04em] text-white uppercase">
                      {service.title}
                    </h3>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {meta.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-[4px] border border-white/12 bg-white/[0.06] px-2.5 py-1 font-mono-code text-[10px] font-medium tracking-[0.04em] text-white/80 uppercase"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Column 3: Concise uppercase editorial description */}
                  <div className="desktop:col-span-3">
                    <p className="max-w-[34ch] text-[12px] leading-[1.6] font-medium tracking-[0.02em] text-white/72 uppercase">
                      {service.description}
                    </p>
                  </div>

                  {/* Column 4: Bespoke minimalist 3D studio still-life artwork */}
                  <div className="desktop:col-span-3">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[6px] border border-white/12 bg-[#14171e]">
                      <Image
                        src={meta.image}
                        alt={meta.imageAlt}
                        fill
                        sizes="(min-width: 1280px) 360px, (min-width: 810px) 48vw, 100vw"
                        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Tools — Bold Left-Aligned Stroke-Draw Animated 6-Column Grid */}
        {allSkills.length > 0 && (
          <div className="mt-20 desktop:mt-24">
            <div className="mb-8 flex flex-col items-start justify-between gap-5 desktop:flex-row desktop:items-center">
              <h3 className="shrink-0 font-geist text-[clamp(34px,3.2vw,52px)] leading-none font-medium tracking-[-0.04em] text-white">
                Tools
              </h3>

              {/* Compact single-row segmented filter bar */}
              <div className="w-full max-w-full overflow-x-auto pb-1 desktop:w-auto">
                <div className="inline-flex min-w-full items-center gap-1 rounded-[9px] border border-white/12 bg-white/[0.04] p-1 whitespace-nowrap desktop:min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveCategory("All")}
                    className={cn(
                      "cursor-pointer rounded-[7px] px-3.5 py-2 text-[13px] font-semibold transition-colors tabular-nums",
                      activeCategory === "All"
                        ? "bg-cinema-sage text-cinema-deep"
                        : "text-white/75 hover:text-white",
                    )}
                  >
                    All{" "}
                    <span
                      className={
                        activeCategory === "All"
                          ? "text-cinema-deep/65"
                          : "text-white/45"
                      }
                    >
                      {allSkills.length}
                    </span>
                  </button>
                  {skills.map((group) => {
                    const active = activeCategory === group.category;
                    return (
                      <button
                        key={group.category}
                        type="button"
                        onClick={() => setActiveCategory(group.category)}
                        className={cn(
                          "cursor-pointer rounded-[7px] px-3.5 py-2 text-[13px] font-semibold transition-colors tabular-nums",
                          active
                            ? "bg-cinema-sage text-cinema-deep"
                            : "text-white/75 hover:text-white",
                        )}
                      >
                        {conciseFilterLabel(group.category)}{" "}
                        <span
                          className={
                            active ? "text-cinema-deep/65" : "text-white/45"
                          }
                        >
                          {group.items.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3-column phone / 6-column desktop architectural tiles matching reference proportions */}
            <div
              ref={toolsGridRef}
              className="grid grid-cols-3 border-t border-l border-white/14 desktop:grid-cols-6"
            >
              {visibleSkills.map((skill, idx) => (
                <div
                  key={`${activeCategory}-${skill.id}`}
                  style={
                    {
                      "--draw-delay": `${Math.min(idx, 18) * 35}ms`,
                    } as CSSProperties
                  }
                  className={cn(
                    "tool-tile group flex min-h-[136px] flex-col items-start justify-between border-r border-b border-white/14 p-3.5 text-left transition-colors duration-200 hover:bg-white/[0.04] tablet:min-h-[208px] tablet:p-6",
                    toolsVisible && "tool-tile-visible",
                  )}
                >
                  <ToolLineGlyph name={skill.name} category={skill.category} />
                  <p className="font-geist text-[12px] leading-[1.25] font-medium tracking-[-0.01em] text-white/90 tablet:text-[15px]">
                    {skill.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom reverse-direction marquee in deep forest ink */}
      <MarqueeStrip
        tone="sage"
        reverse
        items={[
          "Backend Engineering",
          "Applied AI Engineering",
          "Cloud Engineering",
          "Full-Stack Engineering",
          "Mobile Applications",
        ]}
      />
    </section>
  );
}
