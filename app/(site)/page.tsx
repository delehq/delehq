import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getProfile } from "@/lib/data/profile";
import { getServices } from "@/lib/data/services";
import { getPublishedProjects } from "@/lib/data/projects";
import { getPublishedTestimonials } from "@/lib/data/testimonials";
import { getPublishedPosts } from "@/lib/data/blog";
import { getExperience } from "@/lib/data/experience";
import { getSkillsGrouped } from "@/lib/data/skills";
import { getMediaUrl } from "@/lib/supabase/storage";
import { CinematicHero } from "@/components/site/CinematicHero";
import { CinematicAbout } from "@/components/site/CinematicAbout";
import { CinematicWorkStack } from "@/components/site/CinematicWorkStack";
import { CinematicApproach } from "@/components/site/CinematicApproach";
import { CinematicExperience } from "@/components/site/CinematicExperience";
import { CinematicProcess } from "@/components/site/CinematicProcess";
import { PricingSection } from "@/components/site/PricingSection";
import { CinematicFaq } from "@/components/site/CinematicFaq";
import { CinematicContact } from "@/components/site/CinematicContact";
import { SectionRule } from "@/components/site/SectionRule";
import { TestimonialCard } from "@/components/site/TestimonialCard";
import { BlogCard } from "@/components/site/BlogCard";
import { RollingText } from "@/components/ui/RollingText";
import { MobileSlideTrack } from "@/components/ui/MobileSlideTrack";

function computeExperienceYears(
  experience: { start_date: string }[],
): number | null {
  if (experience.length === 0) return null;
  let earliest = Number.POSITIVE_INFINITY;
  for (const item of experience) {
    const time = Date.parse(item.start_date);
    if (!Number.isNaN(time) && time < earliest) {
      earliest = time;
    }
  }
  if (!Number.isFinite(earliest)) return null;
  const years = Math.floor(
    (Date.now() - earliest) / (1000 * 60 * 60 * 24 * 365.25),
  );
  return Math.max(1, years);
}

export default async function HomePage() {
  const [
    profile,
    services,
    allProjects,
    testimonials,
    posts,
    experience,
    skills,
  ] = await Promise.all([
    getProfile(),
    getServices(),
    getPublishedProjects(),
    getPublishedTestimonials(),
    getPublishedPosts(3),
    getExperience(),
    getSkillsGrouped(),
  ]);

  const headshotUrl = getMediaUrl(profile?.headshot_path);
  const resumeUrl = getMediaUrl(profile?.resume_path);
  const experienceYears = Math.max(5, computeExperienceYears(experience) ?? 5);

  const heroProjects = allProjects.map((project) => ({
    id: project.id,
    slug: project.slug,
    title: project.title,
    category: project.category,
    year: project.year,
    summary: project.summary,
    imageUrl: getMediaUrl(project.cover_image_path),
  }));

  return (
    <>
      {/* 1. Full-Bleed Atmospheric Hero + Expanding Project Dock + Gallery Overlay */}
      <CinematicHero
        headshotUrl={headshotUrl}
        fullName={profile?.full_name ?? "Ayodele John"}
        tagline={profile?.tagline ?? "Software Engineer · Backend, Applied AI & Cloud"}
        projects={heroProjects}
      />

      {/* 2. Scroll-Illuminated About Manifesto + Transition Marquee */}
      <CinematicAbout
        bio={
          profile?.bio ??
          "I'm a software engineer focused on backend systems, applied AI and cloud engineering. I build APIs, intelligent application workflows and reliable infrastructure, alongside full-stack web and mobile products."
        }
        projectCount={allProjects.length}
        serviceCount={services.length}
        experienceYears={experienceYears}
      />

      {/* 3. Full-Viewport Stacking Project Showcases */}
      <CinematicWorkStack
        projects={heroProjects.slice(0, 6)}
        totalCount={allProjects.length}
      />

      {/* 4. Sticky 4-Stage Engineering Architecture + 3D Isometric Diagram */}
      <CinematicApproach />

      {/* 5. Full-Bleed Sage Color-Block: Experience, Capabilities & Filterable Stack */}
      <CinematicExperience
        experience={experience}
        services={services}
        skills={skills}
        resumeUrl={resumeUrl}
      />

      {/* 6. Dark 2x2 Engineering Methodology */}
      <CinematicProcess />

      {/* 7. Dark + Sage-Featured Transparent Pricing */}
      <PricingSection />

      {/* 8. Real Client Testimonials (when present in Supabase) */}
      {testimonials.length > 0 && (
        <section
          id="testimonials"
          className="scroll-mt-24 bg-cinema-ink text-white"
        >
          <div className="mx-auto max-w-[1640px] px-5 py-20 tablet:px-10 tablet:py-24 desktop:px-12">
            <SectionRule left="Testimonials" right="Client proof" dot />
            <h2 className="mb-12 font-geist text-[clamp(34px,4.2vw,64px)] leading-[1.06] font-normal tracking-[-0.04em] text-white">
              Trusted by builders and operators.
            </h2>

            {testimonials.length === 1 ? (
              <div className="grid grid-cols-1 gap-6 rounded-2xl border border-white/14 bg-cinema-surface p-7 tablet:p-10 desktop:grid-cols-12 desktop:items-center desktop:gap-10">
                <div className="desktop:col-span-7">
                  <span
                    aria-hidden="true"
                    className="block font-display text-[36px] leading-none text-cinema-sage"
                  >
                    &ldquo;
                  </span>
                  <p className="mt-3 font-geist text-[clamp(22px,2.4vw,34px)] leading-[1.28] font-normal tracking-[-0.025em] text-white">
                    {testimonials[0].quote}
                  </p>
                  <div className="mt-6 flex items-center gap-3 border-t border-white/12 pt-5">
                    <div>
                      <p className="font-geist text-[16px] font-medium text-white">
                        {testimonials[0].author_name}
                      </p>
                      {testimonials[0].author_role && (
                        <p className="font-mono-code text-[11px] tracking-[0.04em] text-cinema-sage uppercase">
                          {testimonials[0].author_role}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {testimonials[0].back_content && (
                  <div className="rounded-xl border border-white/10 bg-[#0d0e11] p-6 desktop:col-span-5">
                    <p className="font-mono-code text-[11px] tracking-[0.06em] text-cinema-mint uppercase">
                      DELIVERY NOTE
                    </p>
                    <p className="mt-3 text-[16px] leading-[1.65] text-white/80">
                      {testimonials[0].back_content}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div
                className={
                  testimonials.length === 2
                    ? "grid grid-cols-1 gap-5 tablet:grid-cols-2"
                    : testimonials.length === 3
                      ? "grid grid-cols-1 gap-5 tablet:grid-cols-3"
                      : "grid grid-cols-1 gap-5 tablet:grid-cols-2 desktop:grid-cols-4"
                }
              >
                {testimonials.map((testimonial) => (
                  <TestimonialCard
                    key={testimonial.id}
                    testimonial={testimonial}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 9. Real Published Writing (when present in Supabase) */}
      {posts.length > 0 && (
        <section id="thoughts" className="scroll-mt-24 bg-cinema-ink text-white">
          <div className="mx-auto max-w-[1640px] px-5 py-20 tablet:px-10 tablet:py-24 desktop:px-12">
            <SectionRule left="Writing" right="Engineering notes" dot />
            <div className="mb-12 flex flex-col items-start justify-between gap-4 tablet:flex-row tablet:items-end">
              <h2 className="font-geist text-[clamp(34px,4.2vw,64px)] leading-[1.06] font-normal tracking-[-0.04em] text-white">
                Latest thoughts.
              </h2>
              <Link
                href="/blog"
                className="group inline-flex items-center gap-1.5 font-mono-code text-[12px] tracking-[0.05em] text-cinema-sage uppercase transition-colors hover:text-cinema-mint"
              >
                <RollingText>All articles</RollingText>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <MobileSlideTrack
              ariaLabel="Latest articles"
              desktopGridClassName="tablet:grid-cols-3 tablet:gap-5"
            >
              {posts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </MobileSlideTrack>
          </div>
        </section>
      )}

      {/* 10. Editorial FAQ Accordion */}
      <CinematicFaq />

      {/* 11. Full-Bleed Pale Sage Interactive Contact Wizard & Brief Form */}
      <CinematicContact
        contactEmail={profile?.contact_email ?? null}
        socialLinks={profile?.social_links ?? []}
        resumeUrl={resumeUrl}
      />
    </>
  );
}
