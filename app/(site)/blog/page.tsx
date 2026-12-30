import type { Metadata } from "next";
import { getPublishedPosts } from "@/lib/data/blog";
import { BlogCard } from "@/components/site/BlogCard";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { SectionRule } from "@/components/site/SectionRule";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Writing on frontend, backend, mobile development, cloud infrastructure, and product delivery from Ayodele John.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Blog — Ayodele John",
    description:
      "Writing on frontend, backend, mobile development, cloud infrastructure, and product delivery from Ayodele John.",
    url: "/blog",
    type: "website",
  },
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return (
    <section className="mx-auto max-w-[1640px] px-5 pt-32 pb-24 tablet:px-10 tablet:pt-40 desktop:px-12">
      <SectionRule
        left="Writing"
        right={`${posts.length} published article${posts.length === 1 ? "" : "s"}`}
        dot
      />

      <div className="flex flex-col gap-6 desktop:flex-row desktop:items-end desktop:justify-between">
        <h1 className="max-w-[740px] font-geist text-[clamp(42px,5.6vw,84px)] leading-[1.02] font-normal tracking-[-0.04em] text-white text-balance">
          Engineering notes &amp; architecture.
        </h1>
        <p className="max-w-[44ch] text-[16px] leading-[1.6] text-white/70">
          Practical perspectives on building scalable web platforms, backend
          APIs, AI automation, and resilient cloud systems.
        </p>
      </div>

      {posts.length > 0 ? (
        <div className="mt-16 grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <p className="mt-16 text-white/60">No posts yet — check back soon.</p>
      )}

      <div className="mt-20 max-w-[680px]">
        <NewsletterForm />
      </div>
    </section>
  );
}
