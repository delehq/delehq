import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPostBySlug, getRelatedPosts } from "@/lib/data/blog";
import { getProfile } from "@/lib/data/profile";
import { getMediaUrl } from "@/lib/supabase/storage";
import { GradientPlaceholder } from "@/components/site/GradientPlaceholder";
import { BlogCard } from "@/components/site/BlogCard";
import { BlogSidebar } from "@/components/site/BlogSidebar";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { MarkdownContent } from "@/components/site/MarkdownContent";
import { SectionRule } from "@/components/site/SectionRule";
import { SITE_URL } from "@/lib/constants";

type PageProps = { params: Promise<{ slug: string }> };

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [related, profile] = await Promise.all([
    getRelatedPosts(post.id, 3),
    getProfile(),
  ]);
  const imageUrl = getMediaUrl(post.cover_image_path);
  const authorHeadshotUrl = getMediaUrl(profile?.headshot_path);
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.summary,
    url: `${SITE_URL}/blog/${post.slug}`,
    ...(post.published_at && { datePublished: post.published_at }),
    dateModified: post.updated_at,
    ...(imageUrl && { image: imageUrl }),
    ...(post.category && { articleSection: post.category }),
    author: {
      "@type": "Person",
      name: profile?.full_name ?? "Ayodele John",
      url: `${SITE_URL}/about`,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Blog", item: `${SITE_URL}/blog` },
      {
        "@type": "ListItem",
        position: 2,
        name: post.title,
        item: `${SITE_URL}/blog/${post.slug}`,
      },
    ],
  };

  const faqs = post.faqs ?? [];
  const faqJsonLd = faqs.length > 0 && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <article className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 tablet:px-10 tablet:pt-36 desktop:px-12">
        <Link
          href="/blog"
          className="mb-10 inline-flex h-[40px] items-center gap-2 rounded-[8px] border border-white/15 bg-cinema-surface px-4 text-[13px] font-medium text-white transition-colors hover:border-cinema-sage hover:text-cinema-mint"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>All articles</span>
        </Link>

        <div className="flex flex-col gap-12 desktop:flex-row desktop:items-start">
          <div className="min-w-0 flex-1">
            <h1 className="max-w-[880px] font-geist text-[clamp(34px,4.6vw,64px)] leading-[1.06] font-normal tracking-[-0.04em] text-white text-balance">
              {post.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3 font-mono-code text-[12px] tracking-[0.04em] text-white/60 uppercase tabular-nums">
              {post.category && (
                <span className="text-cinema-sage">{post.category}</span>
              )}
              {post.category && date && <span aria-hidden="true">·</span>}
              {date && <span>{date}</span>}
              {post.read_time_minutes && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{post.read_time_minutes} min read</span>
                </>
              )}
            </div>

            <p className="mt-6 max-w-[66ch] text-[19px] leading-[1.55] text-white/75">
              {post.summary}
            </p>

            <Link
              href="/about"
              className="mt-6 inline-flex items-center gap-3 rounded-full border border-white/14 bg-cinema-surface py-1.5 pr-4 pl-1.5 transition-colors hover:border-cinema-sage"
            >
              <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/10">
                {authorHeadshotUrl ? (
                  <Image
                    src={authorHeadshotUrl}
                    alt={profile?.full_name ?? "Ayodele John"}
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                ) : null}
              </span>
              <span className="flex flex-col">
                <span className="text-[13px] font-medium text-white">
                  {profile?.full_name ?? "Ayodele John"}
                </span>
                <span className="text-[12px] text-white/60">
                  {profile?.tagline ?? "Software Engineer"}
                </span>
              </span>
            </Link>

            <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/14 bg-cinema-surface">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={post.title}
                  fill
                  sizes="(min-width: 1280px) 900px, 100vw"
                  className="object-cover"
                  priority
                />
              ) : (
                <GradientPlaceholder seed={post.title} />
              )}
            </div>

            <div className="mt-14">
              <MarkdownContent content={post.body} />
            </div>

            {faqs.length > 0 && (
              <div className="mt-16 border-t border-white/14 pt-10">
                <h2 className="mb-6 font-geist text-[28px] font-medium tracking-[-0.03em] text-white">
                  Frequently Asked Questions
                </h2>
                <div className="divide-y divide-white/12 border-y border-white/12">
                  {faqs.map((faq) => (
                    <div key={faq.question} className="py-5">
                      <h3 className="font-geist text-[19px] font-medium text-white">
                        {faq.question}
                      </h3>
                      <p className="mt-2 max-w-[66ch] text-[15px] leading-[1.65] text-white/75">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-16 max-w-[680px]">
              <NewsletterForm />
            </div>
          </div>

          <BlogSidebar contactEmail={profile?.contact_email ?? null} />
        </div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-5 pb-24 tablet:px-10 desktop:px-12">
          <SectionRule left="More articles" right="Keep reading" dot />
          <div className="grid grid-cols-1 gap-6 tablet:grid-cols-3">
            {related.map((p) => (
              <BlogCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return { title: "Post not found", robots: { index: false, follow: true } };
  }

  const imageUrl = getMediaUrl(post.cover_image_path);
  const url = `/blog/${post.slug}`;

  return {
    title: post.title,
    description: post.summary,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: post.title,
      description: post.summary,
      url,
      type: "article",
      ...(post.published_at && { publishedTime: post.published_at }),
      modifiedTime: post.updated_at,
      ...(imageUrl && {
        images: [{ url: imageUrl, width: 1200, height: 630, alt: post.title }],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.summary,
      ...(imageUrl && { images: [imageUrl] }),
    },
  };
}
