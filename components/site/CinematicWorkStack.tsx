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

const AMBIENT_THEMES = [
  "radial-gradient(ellipse at 50% 42%, rgba(188, 92, 42, 0.52) 0%, rgba(44, 24, 15, 0.92) 60%, #151414 100%)",
  "radial-gradient(ellipse at 50% 42%, rgba(46, 98, 178, 0.52) 0%, rgba(18, 30, 56, 0.92) 60%, #141518 100%)",
  "radial-gradient(ellipse at 50% 42%, rgba(56, 124, 88, 0.52) 0%, rgba(17, 36, 26, 0.92) 60%, #131715 100%)",
  "radial-gradient(ellipse at 50% 42%, rgba(146, 52, 68, 0.50) 0%, rgba(38, 16, 22, 0.92) 60%, #161415 100%)",
  "radial-gradient(ellipse at 50% 42%, rgba(92, 74, 158, 0.48) 0%, rgba(25, 21, 44, 0.92) 60%, #151418 100%)",
  "radial-gradient(ellipse at 50% 42%, rgba(126, 134, 68, 0.46) 0%, rgba(30, 34, 18, 0.92) 60%, #151714 100%)",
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
              className="sticky top-0 flex min-h-[86svh] w-full items-center justify-center overflow-hidden border-t border-white/12 px-5 py-16 tablet:min-h-[94svh] tablet:px-10 desktop:px-12"
              style={{
                zIndex: idx + 1,
                background: ambient,
              }}
            >
              {/* Color-matched blurred full-bleed ambient canvas */}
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
                    className="scale-125 object-cover opacity-35 blur-3xl saturate-125"
                  />
                  <div className="absolute inset-0 bg-[#121413]/58" />
                </div>
              )}

              {/* Centered viewfinder project showcase */}
              <div className="relative z-10 mx-auto w-full max-w-[1160px]">
                <div className="mb-4 flex items-center justify-between font-mono-code text-[11px] tracking-[0.06em] text-white/75 uppercase">
                  <span>
                    PROJECT {String(idx + 1).padStart(2, "0")} /{" "}
                    {String(projects.length).padStart(2, "0")}
                  </span>
                  <span className="tabular-nums">{project.year}</span>
                </div>

                <Link
                  href={`/work/${project.slug}`}
                  className="group relative block"
                >
                  {/* Sharp 16:10 artwork container with viewfinder brackets */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-white/18 bg-[#121413]">
                    {project.imageUrl ? (
                      <Image
                        src={project.imageUrl}
                        alt={project.title}
                        fill
                        sizes="(min-width: 1280px) 1160px, 92vw"
                        className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                    ) : (
                      <GradientPlaceholder
                        seed={project.title}
                        label={project.category}
                        className="transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    )}

                    {/* Subtle dark wash on hover */}
                    <div className="absolute inset-0 bg-black/15 transition-colors duration-300 group-hover:bg-black/30" />

                    {/* Four crisp white viewfinder corner brackets */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 left-4 h-5 w-5 border-t-2 border-l-2 border-white/85 transition-transform duration-300 group-hover:translate-x-1 group-hover:translate-y-1 tablet:top-6 tablet:left-6 tablet:h-6 tablet:w-6"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 right-4 h-5 w-5 border-t-2 border-r-2 border-white/85 transition-transform duration-300 group-hover:-translate-x-1 group-hover:translate-y-1 tablet:top-6 tablet:right-6 tablet:h-6 tablet:w-6"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-4 left-4 h-5 w-5 border-b-2 border-l-2 border-white/85 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 tablet:bottom-6 tablet:left-6 tablet:h-6 tablet:w-6"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 bottom-4 h-5 w-5 border-r-2 border-b-2 border-white/85 transition-transform duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1 tablet:right-6 tablet:bottom-6 tablet:h-6 tablet:w-6"
                    />

                    {/* Centered frosted circular launch button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/35 bg-black/45 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-cinema-mint group-hover:bg-cinema-sage group-hover:text-cinema-deep tablet:h-20 tablet:w-20">
                        <ArrowUpRight size={26} aria-hidden="true" />
                      </span>
                    </div>
                  </div>

                  {/* Two-column caption bar directly below frame */}
                  <div className="mt-5 flex flex-col justify-between gap-2 tablet:flex-row tablet:items-baseline">
                    <h3 className="font-geist text-[clamp(24px,2.8vw,38px)] leading-[1.1] font-medium tracking-[-0.03em] text-white transition-colors group-hover:text-cinema-mint">
                      {project.title}
                    </h3>
                    <div className="flex items-center gap-4 text-[14px] text-white/75 tablet:text-[15px]">
                      <span>{project.category}</span>
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-cinema-sage"
                      />
                      <span className="font-mono-code text-[12px] tracking-[0.04em] text-cinema-mint uppercase">
                        Case study
                      </span>
                    </div>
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
