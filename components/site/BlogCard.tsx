import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { GradientPlaceholder } from "@/components/site/GradientPlaceholder";
import { getMediaUrl } from "@/lib/supabase/storage";

type Post = {
  slug: string;
  title: string;
  summary: string;
  cover_image_path: string | null;
  published_at: string | null;
  read_time_minutes?: number | null;
  category?: string | null;
};

export function BlogCard({ post }: { post: Post }) {
  const imageUrl = getMediaUrl(post.cover_image_path);
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-cinema-surface transition-colors hover:border-white/28"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0c0f]">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={post.title}
            fill
            sizes="(min-width: 1280px) 30vw, (min-width: 810px) 45vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <GradientPlaceholder
            seed={post.title}
            className="transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 h-3.5 w-3.5 border-t border-l border-white/75 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 h-3.5 w-3.5 border-r border-b border-white/75 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5 tablet:p-6">
        <div className="flex flex-col gap-2">
          {(post.category || date || post.read_time_minutes) && (
            <div className="flex flex-wrap items-center gap-2 font-mono-code text-[11px] tracking-[0.04em] text-white/60 uppercase tabular-nums">
              {post.category && (
                <span className="text-cinema-sage">{post.category}</span>
              )}
              {post.category && (date || post.read_time_minutes) && (
                <span aria-hidden="true">·</span>
              )}
              {date && <span>{date}</span>}
              {date && post.read_time_minutes ? (
                <span aria-hidden="true">·</span>
              ) : null}
              {post.read_time_minutes && (
                <span>{post.read_time_minutes} min read</span>
              )}
            </div>
          )}
          <h3 className="font-geist text-[20px] leading-[1.25] font-medium tracking-[-0.02em] text-white transition-colors group-hover:text-cinema-mint">
            {post.title}
          </h3>
          <p className="line-clamp-3 text-[14px] leading-[1.6] text-white/70">
            {post.summary}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] tracking-[0.05em] text-cinema-sage uppercase transition-colors group-hover:text-cinema-mint">
          <span>Read article</span>
          <ArrowUpRight size={13} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
