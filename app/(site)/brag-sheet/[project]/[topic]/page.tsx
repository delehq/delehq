import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock } from "lucide-react";
import {
  getAdjacentBragTopics,
  getAllBragTopicParams,
  getBragTopic,
} from "@/lib/brag-sheet";
import { BragSheetScrollBar } from "@/components/site/BragSheetScrollBar";
import { SITE_URL } from "@/lib/constants";

type PageProps = {
  params: Promise<{ project: string; topic: string }>;
};

export function generateStaticParams() {
  return getAllBragTopicParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { project: projectSlug, topic: topicSlug } = await params;
  const match = getBragTopic(projectSlug, topicSlug);
  if (!match) {
    return { title: "Spec not found", robots: { index: false, follow: true } };
  }

  const { project, topic } = match;
  const canonicalPath = `/brag-sheet/${project.slug}/${topic.slug}`;
  const fullTitle = `${topic.title} · ${project.name}`;

  return {
    title: fullTitle,
    description: topic.seoDescription,
    keywords: [...topic.tags, ...topic.stack, project.name, "Ayodele John", "DeleDev"],
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: `${fullTitle} — Ayodele John`,
      description: topic.seoDescription,
      url: `${SITE_URL}${canonicalPath}`,
      type: "article",
      modifiedTime: topic.updatedAt,
      authors: ["Ayodele Miracle John"],
      tags: topic.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: `${fullTitle} — Ayodele John`,
      description: topic.seoDescription,
    },
  };
}

/** Renders inline `backtick` spans as crisp mono code pills. */
function RichInlineText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={idx}
              className="mx-0.5 rounded border border-white/12 bg-[#1c2028] px-1.5 py-0.5 font-mono-code text-[0.86em] text-[#e2e8f0]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </>
  );
}

export default async function BragSheetTopicPage({ params }: PageProps) {
  const { project: projectSlug, topic: topicSlug } = await params;
  const match = getBragTopic(projectSlug, topicSlug);
  if (!match) notFound();

  const { project, topic } = match;
  const { prev, next } = getAdjacentBragTopics(project.slug, topic.slug);
  const canonicalUrl = `${SITE_URL}/brag-sheet/${project.slug}/${topic.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${canonicalUrl}#article`,
        headline: topic.title,
        description: topic.seoDescription,
        url: canonicalUrl,
        dateModified: topic.updatedAt,
        datePublished: topic.updatedAt,
        author: { "@id": `${SITE_URL}/#person` },
        publisher: { "@id": `${SITE_URL}/#person` },
        keywords: [...topic.tags, ...topic.stack].join(", "),
        about: project.name,
        inLanguage: "en",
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
          {
            "@type": "ListItem",
            position: 4,
            name: topic.title,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <BragSheetScrollBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <article className="mx-auto max-w-[1160px] px-5 pt-32 pb-24 text-white tablet:px-8 desktop:pt-36">
        {/* Back link & Breadcrumb trail */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/brag-sheet/${project.slug}`}
            className="inline-flex items-center gap-2 font-mono-code text-[11px] tracking-[0.12em] text-white/60 uppercase transition-colors hover:text-[#e2e8f0]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to {project.name}</span>
          </Link>

          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono-code text-[11px] text-white/45"
          >
            <Link href="/brag-sheet" className="hover:text-white">
              Brag Sheet
            </Link>
            <span>/</span>
            <Link
              href={`/brag-sheet/${project.slug}`}
              className="hover:text-white"
            >
              {project.name}
            </Link>
            <span>/</span>
            <span className="text-[#d6dce6]">{topic.index}</span>
          </nav>
        </div>

        {/* Spec Document Header */}
        <header className="pb-10">
          <p className="font-mono-code text-[11px] tracking-[0.16em] text-[#d6dce6] uppercase">
            {project.name} · SPEC {topic.index}
          </p>
          <h1 className="mt-3 max-w-[24ch] font-geist text-[clamp(30px,4.4vw,52px)] leading-[1.08] font-medium tracking-[-0.04em] text-white text-balance">
            {topic.title}
            <span className="text-[#d6dce6]">.</span>
          </h1>
          <p className="mt-4 max-w-[68ch] text-[16px] leading-[1.7] text-white/70">
            {topic.shortSummary}
          </p>

          {/* Header Metadata Strip */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/10 py-3.5 font-mono-code text-[11px] text-white/55">
            <span>
              ROLE: <strong className="font-medium text-white/85">{project.role}</strong>
            </span>
            <span>
              TIMELINE:{" "}
              <strong className="font-medium text-white/85 tabular-nums">
                {project.timeline}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={12} aria-hidden="true" />
              <strong className="font-medium text-white/85 tabular-nums">
                {topic.readTimeMinutes} min read
              </strong>
            </span>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center gap-1 text-[#d6dce6] uppercase transition-colors hover:text-white"
              >
                <span>Live platform</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Telemetry / Engineering Invariant Metrics */}
          {topic.metrics.length > 0 && (
            <div className="mt-6 grid grid-cols-1 gap-3 tablet:grid-cols-3">
              {topic.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-white/10 bg-[#15171c] p-4"
                >
                  <p className="font-geist text-[22px] leading-tight font-semibold tracking-[-0.025em] text-white tabular-nums">
                    {metric.value}
                  </p>
                  <p className="mt-1 font-mono-code text-[10px] tracking-[0.08em] text-[#d6dce6] uppercase">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-[12px] leading-[1.45] text-white/55">
                    {metric.context}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Section Jump Strip */}
          <nav
            aria-label="Jump to section"
            className="mt-6 flex flex-wrap items-center gap-2"
          >
            {topic.sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#15171c] px-2.5 py-1 font-mono-code text-[11px] text-white/65 transition-colors hover:border-[#d6dce6]/45 hover:text-white"
              >
                <span className="text-[#d6dce6]">{section.index}</span>
                <span className="hidden tablet:inline">{section.title}</span>
              </a>
            ))}
          </nav>
        </header>

        {/* 2-Column Sticky-Rail Engineering Spec Document */}
        <div className="flex flex-col">
          {topic.sections.map((section) => {
            const isOutcome = section.index === "OUTCOME";
            return (
              <section
                key={section.id}
                id={section.id}
                className="grid scroll-mt-24 grid-cols-1 gap-6 border-t border-white/12 py-10 tablet:grid-cols-[minmax(220px,300px)_1fr] tablet:gap-12 tablet:py-12"
              >
                {/* Sticky Left Rail */}
                <div className="self-start tablet:sticky tablet:top-24">
                  <p className="font-mono-code text-[11px] tracking-[0.14em] text-[#d6dce6] uppercase">
                    {section.index}
                  </p>
                  <h2 className="mt-2 font-geist text-[21px] leading-[1.28] font-medium tracking-[-0.025em] text-white tablet:text-[23px]">
                    {section.title}
                  </h2>
                </div>

                {/* Right-Hand Prose & Structured Artifacts */}
                <div className="min-w-0 space-y-5">
                  {section.paragraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-[15px] leading-[1.85] text-[#c2c8d4]"
                    >
                      <RichInlineText text={paragraph} />
                    </p>
                  ))}

                  {/* Optional Architectural Request / State Flow Chain */}
                  {section.flowSteps && section.flowSteps.length > 0 && (
                    <div className="rounded-xl border border-white/10 bg-[#12141a] p-4">
                      <p className="mb-3 font-mono-code text-[10px] tracking-[0.14em] text-white/45 uppercase">
                        EXECUTION FLOW
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {section.flowSteps.map((step, i) => (
                          <Fragment key={step}>
                            <span className="rounded-md border border-white/14 bg-[#1c2028] px-2.5 py-1.5 font-mono-code text-[11px] text-[#f4f6fa]">
                              {step}
                            </span>
                            {i < section.flowSteps!.length - 1 && (
                              <span
                                aria-hidden="true"
                                className="font-mono-code text-[12px] text-[#d6dce6]/70"
                              >
                                →
                              </span>
                            )}
                          </Fragment>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Optional Inline Schema / Invariant Card */}
                  {section.inlineList && (
                    <div className="rounded-xl border border-white/10 bg-[#15171c] p-5">
                      <p className="font-mono-code text-[10px] tracking-[0.14em] text-white/50 uppercase">
                        {section.inlineList.title}
                      </p>
                      <ul className="mt-3.5 space-y-2.5">
                        {section.inlineList.items.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 text-[14px] leading-[1.7] text-[#c9d0dc]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2.5 h-[5px] w-[5px] shrink-0 rounded-full bg-[#d6dce6]"
                            />
                            <span>
                              <RichInlineText text={item} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Optional Left-Bordered Engineering Decisions Panel */}
                  {section.panel && (
                    <div className="rounded-r-xl border border-white/10 border-l-2 border-l-[#d6dce6] bg-[#161920] p-5">
                      <p className="font-mono-code text-[10px] tracking-[0.14em] text-[#d6dce6] uppercase">
                        {section.panel.label}
                      </p>
                      <ul className="mt-3.5 space-y-2.5">
                        {section.panel.items.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-[14px] leading-[1.7] text-[#d1d7e2]"
                          >
                            <span
                              aria-hidden="true"
                              className="shrink-0 font-mono-code text-[#d6dce6]"
                            >
                              —
                            </span>
                            <span>
                              <RichInlineText text={item} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tech Stack Tags at bottom of OUTCOME */}
                  {isOutcome && topic.stack.length > 0 && (
                    <div className="pt-3">
                      <p className="mb-3 font-mono-code text-[10px] tracking-[0.14em] text-white/45 uppercase">
                        TECHNOLOGIES &amp; PATTERNS
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {topic.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-white/14 bg-[#15171c] px-3 py-1.5 font-mono-code text-[11px] text-[#e2e8f0]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Prev / Next Spec Navigation */}
        <nav
          aria-label="Adjacent architecture specs"
          className="mt-8 grid grid-cols-1 gap-4 border-t border-white/12 pt-10 tablet:grid-cols-2"
        >
          {prev ? (
            <Link
              href={`/brag-sheet/${prev.project.slug}/${prev.topic.slug}`}
              className="group flex flex-col rounded-xl border border-white/10 bg-[#15171c] p-5 transition-colors hover:border-[#d6dce6]/45"
            >
              <span className="inline-flex items-center gap-1.5 font-mono-code text-[10px] tracking-[0.12em] text-white/50 uppercase">
                <ArrowLeft size={12} aria-hidden="true" />
                <span>Previous spec · {prev.project.name}</span>
              </span>
              <span className="mt-2 font-geist text-[16px] font-medium text-white transition-colors group-hover:text-[#e2e8f0]">
                {prev.topic.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {next && (
            <Link
              href={`/brag-sheet/${next.project.slug}/${next.topic.slug}`}
              className="group flex flex-col items-end rounded-xl border border-white/10 bg-[#15171c] p-5 text-right transition-colors hover:border-[#d6dce6]/45"
            >
              <span className="inline-flex items-center gap-1.5 font-mono-code text-[10px] tracking-[0.12em] text-white/50 uppercase">
                <span>Next spec · {next.project.name}</span>
                <ArrowRight size={12} aria-hidden="true" />
              </span>
              <span className="mt-2 font-geist text-[16px] font-medium text-white transition-colors group-hover:text-[#e2e8f0]">
                {next.topic.title}
              </span>
            </Link>
          )}
        </nav>
      </article>
    </>
  );
}
