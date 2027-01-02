import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Code2 } from "lucide-react";
import { getProjectBySlug, getRelatedProjects } from "@/lib/data/projects";
import { getBragProject } from "@/lib/data/brag-sheet";
import { getMediaUrl } from "@/lib/supabase/storage";
import { GradientPlaceholder } from "@/components/site/GradientPlaceholder";
import { ProjectCard } from "@/components/site/ProjectCard";
import { MarkdownContent } from "@/components/site/MarkdownContent";
import { SectionRule } from "@/components/site/SectionRule";
import { SITE_URL } from "@/lib/constants";

type PageProps = { params: Promise<{ slug: string }> };

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const related = await getRelatedProjects(project.id, 2);
  const imageUrl = getMediaUrl(project.cover_image_path);
  const bragProject = await getBragProject(project.slug);

  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    url: `${SITE_URL}/work/${project.slug}`,
    ...(imageUrl && { image: imageUrl }),
    ...(project.year && { dateCreated: String(project.year) }),
    creator: { "@type": "Person", name: "Ayodele John" },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Work", item: `${SITE_URL}/work` },
      {
        "@type": "ListItem",
        position: 2,
        name: project.title,
        item: `${SITE_URL}/work/${project.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Full-Bleed Cinematic Case Study Hero */}
      <section className="relative flex min-h-[82svh] w-full flex-col justify-between overflow-hidden border-b border-white/12 px-5 pt-28 pb-12 text-white tablet:px-10 desktop:px-12 desktop:pb-16">
        {/* Ambient blurred backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt=""
              fill
              priority
              sizes="100vw"
              className="scale-110 object-cover opacity-28 blur-2xl"
            />
          ) : (
            <div className="h-full w-full bg-[radial-gradient(ellipse_at_60%_30%,rgba(214,220,230,0.14),#0d0e11_70%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d0e11]/80 via-[#0d0e11]/72 to-[#0d0e11]" />
        </div>

        {/* Top-left Back Pill */}
        <div className="relative z-10 mx-auto w-full max-w-[1640px]">
          <Link
            href="/work"
            className="inline-flex h-[42px] items-center gap-2 rounded-[8px] border border-white/15 bg-[#0d0e11]/90 px-4 text-[13px] font-medium text-white backdrop-blur-md transition-colors hover:border-cinema-sage hover:text-cinema-mint"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to work</span>
          </Link>
        </div>

        {/* Case Study Title, Summary, CTAs & Hairline Metadata Table */}
        <div className="relative z-10 mx-auto mt-16 grid w-full max-w-[1640px] grid-cols-1 items-end gap-12 desktop:grid-cols-12">
          <div className="desktop:col-span-8">
            <h1 className="font-geist text-[clamp(40px,5.8vw,86px)] leading-[1.02] font-normal tracking-[-0.04em] text-white text-balance">
              {project.title}
            </h1>
            <p className="mt-6 max-w-[58ch] text-[18px] leading-[1.55] text-white/75">
              {project.summary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {project.project_url && (
                <a
                  href={project.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[46px] items-center gap-2 rounded-[8px] bg-cinema-sage px-6 text-[14px] font-semibold text-cinema-deep transition-colors hover:bg-white"
                >
                  <span>Visit live site</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
              {bragProject && (
                <Link
                  href={`/brag-sheet/${bragProject.slug}`}
                  className="inline-flex h-[46px] items-center gap-2 rounded-[8px] border border-white/20 bg-white/5 px-6 text-[14px] font-medium text-white transition-colors hover:border-[#d6dce6]/55 hover:bg-white/10"
                >
                  <span>Engineering brag sheet</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              )}
              {project.repo_url && (
                <a
                  href={project.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[46px] items-center gap-2 rounded-[8px] border border-white/20 bg-white/5 px-6 text-[14px] font-medium text-white transition-colors hover:border-white/45 hover:bg-white/10"
                >
                  <Code2 size={16} aria-hidden="true" />
                  <span>Source code</span>
                </a>
              )}
            </div>
          </div>

          {/* Hairline Metadata Table */}
          <dl className="border-t border-white/18 text-[14px] desktop:col-span-4">
            <div className="flex items-center justify-between border-b border-white/14 py-3.5">
              <dt className="font-mono-code text-[11px] tracking-[0.06em] text-white/55 uppercase">
                Category
              </dt>
              <dd className="text-right font-medium text-white">
                {project.category}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-white/14 py-3.5">
              <dt className="font-mono-code text-[11px] tracking-[0.06em] text-white/55 uppercase">
                Year
              </dt>
              <dd className="font-mono-code text-right text-white tabular-nums">
                {project.year}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-white/14 py-3.5">
              <dt className="font-mono-code text-[11px] tracking-[0.06em] text-white/55 uppercase">
                Role
              </dt>
              <dd className="text-right font-medium text-white">
                {bragProject?.role ?? "Software Engineering"}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Main Showcase Artwork & Narrative */}
      <section className="mx-auto max-w-[1640px] px-5 py-16 tablet:px-10 tablet:py-24 desktop:px-12">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/14 bg-cinema-surface">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={project.title}
              fill
              sizes="(min-width: 1280px) 1500px, 100vw"
              className="object-cover"
              priority
            />
          ) : (
            <GradientPlaceholder seed={project.title} label={project.category} />
          )}
        </div>

        {project.content && (
          <div className="mt-16 grid grid-cols-1 gap-10 border-t border-white/12 pt-14 desktop:grid-cols-12">
            <div className="desktop:col-span-4">
              <p className="font-mono-code text-[11px] tracking-[0.06em] text-cinema-sage uppercase">
                CASE STUDY BREAKDOWN
              </p>
              <p className="mt-3 max-w-[32ch] text-[15px] leading-[1.6] text-white/65">
                Architecture choices, engineering tradeoffs, contributions and
                delivery-stage context.
              </p>
            </div>
            <div className="desktop:col-span-8">
              <MarkdownContent content={project.content} />
            </div>
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1640px] px-5 pb-24 tablet:px-10 desktop:px-12">
          <SectionRule left="More projects" right="Continue exploring" dot />
          <div className="grid grid-cols-1 gap-8 tablet:grid-cols-2">
            {related.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return {
      title: "Project not found",
      robots: { index: false, follow: true },
    };
  }

  const imageUrl = getMediaUrl(project.cover_image_path);
  const url = `/work/${project.slug}`;

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: project.title,
      description: project.summary,
      url,
      type: "article",
      ...(imageUrl && {
        images: [{ url: imageUrl, width: 1200, height: 630, alt: project.title }],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.summary,
      ...(imageUrl && { images: [imageUrl] }),
    },
  };
}
