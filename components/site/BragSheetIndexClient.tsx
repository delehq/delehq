"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BragProject } from "@/lib/brag-sheet";
import { cn } from "@/lib/utils";

type BragSheetIndexClientProps = {
  projects: BragProject[];
};

export function BragSheetIndexClient({ projects }: BragSheetIndexClientProps) {
  const [selectedDomain, setSelectedDomain] = useState<string>("All");

  const domains = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.domain)));
    return ["All", ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedDomain === "All") return projects;
    return projects.filter((p) => p.domain === selectedDomain);
  }, [projects, selectedDomain]);

  return (
    <div>
      {/* Compact single-row domain filter */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono-code text-[11px] tracking-[0.12em] text-white/55 uppercase">
          SYSTEMS &amp; ARCHITECTURE SPECS ({filtered.length})
        </p>
        <div
          role="tablist"
          aria-label="Filter brag sheet projects by domain"
          className="inline-flex flex-wrap items-center gap-1 rounded-[9px] border border-white/10 bg-[#15171c] p-1"
        >
          {domains.map((domain) => {
            const count =
              domain === "All"
                ? projects.length
                : projects.filter((p) => p.domain === domain).length;
            const active = selectedDomain === domain;
            return (
              <button
                key={domain}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedDomain(domain)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-3 py-1.5 font-mono-code text-[11px] tracking-[0.04em] transition-colors",
                  active
                    ? "bg-[#d6dce6] font-semibold text-[#0d0e11]"
                    : "text-white/65 hover:text-white",
                )}
              >
                <span>{domain}</span>
                <span
                  className={cn(
                    "tabular-nums",
                    active ? "text-[#0d0e11]/70" : "text-white/40",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Numbered Project Rows */}
      <div className="flex flex-col border-t border-white/12">
        {filtered.map((project) => (
          <Link
            key={project.slug}
            href={`/brag-sheet/${project.slug}`}
            className="group grid grid-cols-1 items-start gap-5 border-b border-white/12 px-4 py-7 transition-colors hover:bg-[#15171c]/90 tablet:grid-cols-[72px_1fr_auto] tablet:items-center tablet:px-6"
          >
            {/* Index */}
            <span className="font-mono-code text-[13px] tracking-[0.08em] text-[#d6dce6] tabular-nums">
              {project.index}
            </span>

            {/* Main Info */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-geist text-[clamp(22px,2.4vw,30px)] leading-[1.15] font-medium tracking-[-0.03em] text-white transition-colors group-hover:text-[#e2e8f0]">
                  {project.name}
                </h2>
                <span className="rounded-md border border-white/12 bg-[#1c2028] px-2.5 py-0.5 font-mono-code text-[10px] tracking-[0.08em] text-white/70 uppercase">
                  {project.domain}
                </span>
                <span className="font-mono-code text-[11px] text-white/45 tabular-nums">
                  {project.timeline}
                </span>
              </div>

              <p className="mt-2 max-w-[68ch] text-[14px] leading-[1.6] text-white/65">
                {project.subtitle} — {project.highlights[0]}.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {project.topics.map((topic) => (
                  <span
                    key={topic.slug}
                    className="rounded border border-white/10 bg-[#0d0e11] px-2 py-0.5 font-mono-code text-[10px] text-white/55"
                  >
                    {topic.index} · {topic.tags[0]}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Metadata & Arrow */}
            <div className="flex items-center gap-4 self-center">
              <span className="font-mono-code text-[11px] tracking-[0.06em] text-white/50 uppercase tabular-nums">
                {project.topics.length}{" "}
                {project.topics.length === 1 ? "spec" : "specs"}
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#15171c] text-white/70 transition-all group-hover:translate-x-0.5 group-hover:border-[#d6dce6]/45 group-hover:bg-[#d6dce6] group-hover:text-[#0d0e11]">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
