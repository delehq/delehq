import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { GradientPlaceholder } from "@/components/site/GradientPlaceholder";
import { getMediaUrl } from "@/lib/supabase/storage";

type Project = {
  slug: string;
  title: string;
  category: string;
  year?: number;
  cover_image_path: string | null;
};

export function ProjectCard({ project }: { project: Project }) {
  const imageUrl = getMediaUrl(project.cover_image_path);

  return (
    <Link href={`/work/${project.slug}`} className="group flex flex-col gap-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/14 bg-cinema-surface">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={project.title}
            fill
            sizes="(min-width: 1280px) 44vw, (min-width: 810px) 48vw, 100vw"
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          />
        ) : (
          <GradientPlaceholder
            seed={project.title}
            label={project.category}
            className="transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-black/10 transition-colors duration-300 group-hover:bg-black/30" />

        {/* Viewfinder corner brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-4 left-4 h-4 w-4 border-t border-l border-white/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-4 right-4 h-4 w-4 border-t border-r border-white/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 border-b border-l border-white/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-4 h-4 w-4 border-r border-b border-white/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-12 w-12 scale-90 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:scale-100 group-hover:border-cinema-mint group-hover:bg-cinema-sage group-hover:text-cinema-deep group-hover:opacity-100">
            <ArrowUpRight size={19} aria-hidden="true" />
          </span>
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h3 className="font-geist text-[22px] leading-[1.2] font-medium tracking-[-0.02em] text-white transition-colors group-hover:text-cinema-mint">
            {project.title}
          </h3>
          <p className="mt-1 text-[14px] text-white/65">{project.category}</p>
        </div>
        {project.year && (
          <span className="shrink-0 font-mono-code text-[12px] text-white/55 tabular-nums">
            {project.year}
          </span>
        )}
      </div>
    </Link>
  );
}
