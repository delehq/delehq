import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { getAllBragProjects, getBragProject } from "@/lib/brag-sheet";
import { SITE_URL } from "@/lib/constants";

type PageProps = {
  params: Promise<{ project: string }>;
};

export function generateStaticParams() {
  return getAllBragProjects().map((project) => ({ project: project.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { project: projectSlug } = await params;
  const project = getBragProject(projectSlug);
  if (!project) {
    return { title: "Project not found", robots: { index: false, follow: true } };
  }

  const url = `${SITE_URL}/brag-sheet/${project.slug}`;
  return {
    title: `${project.name} — Brag Sheet`,
    description: project.seoDescription,
    alternates: { canonical: `/brag-sheet/${project.slug}` },
    openGraph: {
      title: `${project.name} — Engineering Brag Sheet`,
      description: project.seoDescription,
      url,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} — Engineering Brag Sheet`,
      description: project.seoDescription,
    },
  };
}

export default async function BragSheetProjectPage({ params }: PageProps) {
  const { project: projectSlug } = await params;
  const project = getBragProject(projectSlug);
  if (!project) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/brag-sheet/${project.slug}#project`,
        url: `${SITE_URL}/brag-sheet/${project.slug}`,
        name: `${project.name} — Engineering Brag Sheet`,
        description: project.seoDescription,
        author: { "@id": `${SITE_URL}/#person` },
        hasPart: project.topics.map((topic) => ({
          "@type": "TechArticle",
          headline: topic.title,
          url: `${SITE_URL}/brag-sheet/${project.slug}/${topic.slug}`,
          description: topic.seoDescription,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Brag Sheet",
            item: `${SITE_URL}/brag-sheet`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.name,
            item: `${SITE_URL}/brag-sheet/${project.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className="mx-auto max-w-[1200px] px-5 pt-32 pb-24 text-white tablet:px-8 desktop:pt-36">
        {/* Breadcrumbs & Back link */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/brag-sheet"
            className="inline-flex items-center gap-2 font-mono-code text-[11px] tracking-[0.12em] text-white/60 uppercase transition-colors hover:text-[#e2e8f0]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to brag sheet</span>
          </Link>

          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-mono-code text-[11px] text-white/45"
          >
            <Link href="/brag-sheet" className="hover:text-white">
              Brag Sheet
            </Link>
            <span>/</span>
            <span className="text-[#d6dce6]">{project.name}</span>
          </nav>
        </div>

        {/* Project Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-10 desktop:flex-row desktop:items-end">
          <div>
            <p className="font-mono-code text-[11px] tracking-[0.14em] text-[#d6dce6] uppercase">
              {project.index} · {project.domain} · {project.timeline}
            </p>
            <h1 className="mt-3 font-geist text-[clamp(44px,7vw,86px)] leading-[0.98] font-medium tracking-[-0.055em] text-white">
              {project.name}
              <span className="text-[#d6dce6]">.</span>
            </h1>
            <p className="mt-3 font-mono-code text-[12px] text-white/60">
              {project.role}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[42px] items-center gap-1.5 rounded-[8px] border border-white/16 bg-[#15171c] px-4 font-mono-code text-[11px] tracking-[0.08em] text-white uppercase transition-colors hover:border-[#d6dce6]/50 hover:bg-[#1c2028]"
              >
                <span>Live site</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[42px] items-center gap-1.5 rounded-[8px] border border-white/16 bg-[#15171c] px-4 font-mono-code text-[11px] tracking-[0.08em] text-white uppercase transition-colors hover:border-[#d6dce6]/50 hover:bg-[#1c2028]"
              >
                <span>GitHub</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
            {project.caseStudySlug && (
              <Link
                href={`/work/${project.caseStudySlug}`}
                className="inline-flex h-[42px] items-center gap-1.5 rounded-[8px] bg-[#d6dce6] px-4 font-mono-code text-[11px] font-semibold tracking-[0.08em] text-[#0d0e11] uppercase transition-colors hover:bg-white"
              >
                <span>Case study</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        {/* Architectural Overview & Highlights */}
        <div className="grid grid-cols-1 gap-8 py-10 desktop:grid-cols-12">
          <div className="desktop:col-span-7">
            <p className="text-[16px] leading-[1.78] text-white/75">
              {project.description}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#15171c] p-5 desktop:col-span-5">
            <p className="font-mono-code text-[10px] tracking-[0.14em] text-[#d6dce6] uppercase">
              KEY SHIPPED OUTCOMES
            </p>
            <ul className="mt-3.5 space-y-2.5">
              {project.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[13px] leading-[1.55] text-white/80"
                >
                  <CheckCircle2
                    size={15}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[#d6dce6]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Numbered Deep-Dive Specs List */}
        <div className="mt-4">
          <p className="mb-4 font-mono-code text-[11px] tracking-[0.14em] text-white/50 uppercase">
            ARCHITECTURE &amp; ENGINEERING SPECS ({project.topics.length})
          </p>

          <div className="flex flex-col border-t border-white/12">
            {project.topics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/brag-sheet/${project.slug}/${topic.slug}`}
                className="group grid grid-cols-1 items-start gap-5 border-b border-white/12 px-4 py-7 transition-colors hover:bg-[#15171c]/90 tablet:grid-cols-[72px_1fr_auto] tablet:items-center tablet:px-6"
              >
                <span className="font-mono-code text-[13px] tracking-[0.08em] text-[#d6dce6] tabular-nums">
                  {topic.index}
                </span>

                <div className="min-w-0">
                  <h2 className="font-geist text-[clamp(20px,2.2vw,26px)] leading-[1.2] font-medium tracking-[-0.025em] text-white transition-colors group-hover:text-[#e2e8f0]">
                    {topic.title}
                  </h2>
                  <p className="mt-2 max-w-[66ch] text-[14px] leading-[1.6] text-white/65">
                    {topic.shortSummary}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {topic.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-white/10 bg-[#0d0e11] px-2.5 py-0.5 font-mono-code text-[10px] tracking-[0.04em] text-white/60"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="font-mono-code text-[10px] text-white/40 tabular-nums">
                      · {topic.readTimeMinutes} min read
                    </span>
                  </div>
                </div>

                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#15171c] text-white/70 transition-all group-hover:translate-x-0.5 group-hover:border-[#d6dce6]/45 group-hover:bg-[#d6dce6] group-hover:text-[#0d0e11]">
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
