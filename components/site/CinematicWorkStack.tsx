import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { GradientPlaceholder } from "@/components/site/GradientPlaceholder";
import { RollingText } from "@/components/ui/RollingText";

export type ShowcaseProject = {
  id: string;
  slug: string;
  title: string;
  category: string;
  year: number;
  summary: string;
  imageUrl: string | null;
};

// Fallback luminous ambient washes when a project has no uploaded cover artwork yet
const AMBIENT_THEMES = [
  "radial-gradient(ellipse at 50% 45%, #8a4a24 0%, #4d2612 55%, #1c0f08 100%)",
  "radial-gradient(ellipse at 50% 45%, #2b548a 0%, #162a4a 55%, #0c1422 100%)",
  "radial-gradient(ellipse at 50% 45%, #2a634b 0%, #143628 55%, #0b1913 100%)",
  "radial-gradient(ellipse at 50% 45%, #7a3142 0%, #401822 55%, #1a0b0f 100%)",
  "radial-gradient(ellipse at 50% 45%, #4f4184 0%, #272046 55%, #110e1f 100%)",
  "radial-gradient(ellipse at 50% 45%, #485468 0%, #222834 55%, #0f1218 100%)",
];

export function CinematicWorkStack({
  projects,
  totalCount,
}: {
  projects: ShowcaseProject[];
  totalCount: number;
}) {
  if (projects.length === 0) return null;

  return (
    <section id="work" aria-label="Selected Work" className="relative bg-cinema-ink">
      <div className="relative">
        {projects.map((project, idx) => {
          const ambient = AMBIENT_THEMES[idx % AMBIENT_THEMES.length];

          return (
            <article
              key={project.id}
              className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden px-5 py-14 tablet:px-10 desktop:px-12"
              style={{
                zIndex: idx + 1,
                background: ambient,
              }}
            >
              {/* Full-bleed luminous ambient aura projected directly from the project's artwork */}
              {project.imageUrl && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <Image
                    src={project.imageUrl}
                    alt=""
                    fill
                    sizes="100vw"
                    className="scale-125 object-cover opacity-95 blur-[90px] saturate-150 brightness-[0.82]"
                  />
                  {/* Soft vignette so captions remain legible against any bright artwork */}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(0,0,0,0.06)_0%,rgba(0,0,0,0.34)_75%,rgba(0,0,0,0.52)_100%)]" />
                </div>
              )}

              {/* Pure centered floating exhibition plate */}
              <div className="relative z-10 mx-auto w-full max-w-[760px] desktop:max-w-[820px]">
                <Link
                  href={`/work/${project.slug}`}
                  className="group block focus:outline-none"
                >
                  {/* Unobstructed artwork frame — no overlays or icons blocking the visual */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] bg-[#121418] shadow-[0_32px_90px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]">
                    {project.imageUrl ? (
                      <Image
                        src={project.imageUrl}
                        alt={project.title}
                        fill
                        sizes="(min-width: 1280px) 820px, 90vw"
                        className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                    ) : (
                      <GradientPlaceholder
                        seed={project.title}
                        label={project.category}
                        className="transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    )}

                    {/* Subtle white viewfinder corners appear only on hover */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 left-4 h-4 w-4 border-t-[1.5px] border-l-[1.5px] border-white/85 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 right-4 h-4 w-4 border-t-[1.5px] border-r-[1.5px] border-white/85 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 border-b-[1.5px] border-l-[1.5px] border-white/85 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 bottom-4 h-4 w-4 border-r-[1.5px] border-b-[1.5px] border-white/85 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  </div>

                  {/* Minimal two-column gallery caption directly beneath the frame */}
                  <div className="mt-3.5 flex items-baseline justify-between gap-4 px-0.5">
                    <h3 className="font-geist text-[15px] leading-[1.3] font-medium tracking-[-0.01em] text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] tablet:text-[16px]">
                      {project.title}
                    </h3>
                    <p className="text-right font-geist text-[14px] leading-[1.3] text-white/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] tablet:text-[15px]">
                      {project.category}
                    </p>
                  </div>
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom archive bar */}
      <div className="relative z-20 border-t border-white/12 bg-cinema-ink">
        <div className="mx-auto flex max-w-[1640px] flex-col items-start justify-between gap-4 px-5 py-10 tablet:flex-row tablet:items-center tablet:px-10 desktop:px-12">
          <p className="font-mono-code text-[12px] tracking-[0.05em] text-white/70 uppercase">
            Showing {projects.length} of {totalCount} published builds
          </p>
          <Link
            href="/work"
            className="group inline-flex h-[46px] items-center gap-2 rounded-[8px] border border-white/18 bg-cinema-surface px-6 text-[14px] font-medium text-white transition-colors hover:border-cinema-sage hover:bg-cinema-sage hover:text-cinema-deep"
          >
            <RollingText>Explore all projects</RollingText>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
