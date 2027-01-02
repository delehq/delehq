import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getPublishedProjectsPaged } from "@/lib/data/projects";
import { ProjectCard } from "@/components/site/ProjectCard";
import { SectionRule } from "@/components/site/SectionRule";

const PAGE_SIZE = 6;

const title = "Work";
const description =
  "Explore Ayodele John's software projects and case studies across C#/.NET, web and mobile, Go, Python AI integrations and cloud infrastructure.";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}): Promise<Metadata> {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  return {
    title,
    description,
    alternates: {
      canonical: page > 1 ? `/work?page=${page}` : "/work",
    },
    openGraph: {
      title: `${title} — Ayodele John`,
      description,
      url: "/work",
      type: "website",
    },
    ...(page > 1 && { robots: { index: false, follow: true } }),
  };
}

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { items: projects, count } = await getPublishedProjectsPaged(
    page,
    PAGE_SIZE,
  );
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <section className="mx-auto max-w-[1640px] px-5 pt-32 pb-24 tablet:px-10 tablet:pt-40 desktop:px-12">
      <SectionRule
        left="Selected work"
        right={`${count} published build${count === 1 ? "" : "s"}`}
        dot
      />

      <div className="flex flex-col gap-6 desktop:flex-row desktop:items-end desktop:justify-between">
        <h1 className="max-w-[780px] font-geist text-[clamp(42px,5.6vw,84px)] leading-[1.02] font-normal tracking-[-0.04em] text-white text-balance">
          Software systems &amp; case studies.
        </h1>
        <p className="max-w-[44ch] text-[16px] leading-[1.6] text-white/70">
          Production work, portfolio demonstrations and release-candidate projects
          across backend, frontend, .NET, Go, AI and cloud. Each case study
          identifies its scope and delivery stage.
        </p>
      </div>

      {projects.length > 0 ? (
        <div className="mt-16 grid grid-cols-1 gap-8 tablet:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <p className="mt-16 text-white/60">Projects coming soon.</p>
      )}

      {totalPages > 1 && (
        <div className="mt-16 flex items-center justify-center gap-4">
          {page > 1 ? (
            <Link
              href={`/work?page=${page - 1}`}
              aria-label="Previous page"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-cinema-sage hover:bg-cinema-sage hover:text-cinema-deep"
            >
              <ArrowLeft size={16} />
            </Link>
          ) : (
            <span
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/25"
            >
              <ArrowLeft size={16} />
            </span>
          )}
          <span className="min-w-28 text-center font-mono-code text-[12px] text-white/65 tabular-nums">
            PAGE {page} OF {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={`/work?page=${page + 1}`}
              aria-label="Next page"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-cinema-sage hover:bg-cinema-sage hover:text-cinema-deep"
            >
              <ArrowRight size={16} />
            </Link>
          ) : (
            <span
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/25"
            >
              <ArrowRight size={16} />
            </span>
          )}
        </div>
      )}
    </section>
  );
}
