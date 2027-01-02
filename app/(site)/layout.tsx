import type { ReactNode } from "react";
import { SmoothScrollProvider } from "@/components/ui/SmoothScrollProvider";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { FixedCtaButtons } from "@/components/site/FixedCtaButtons";
import { DifferenceCursor } from "@/components/site/DifferenceCursor";
import { SitePreloader } from "@/components/site/SitePreloader";
import { getTotalBragTopicCount } from "@/lib/data/brag-sheet";
import { getProfile } from "@/lib/data/profile";
import { getPublishedPosts } from "@/lib/data/blog";
import { getPublishedProjects } from "@/lib/data/projects";
import { getMediaUrl } from "@/lib/supabase/storage";

export default async function SiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [profile, projects, posts, bragSpecCount] = await Promise.all([
    getProfile(),
    getPublishedProjects(),
    getPublishedPosts(),
    getTotalBragTopicCount().catch(() => 0),
  ]);

  const fullName = profile?.full_name ?? "Ayodele John";
  const brand = "DELE";
  const resumeUrl = getMediaUrl(profile?.resume_path);
  const headshotUrl = getMediaUrl(profile?.headshot_path);
  const showBlog = posts.length > 0;

  return (
    <SmoothScrollProvider>
      <div className="cinema-shell">
        <SitePreloader />
        <DifferenceCursor />
        <Navbar
          brand={brand}
          showBlog={showBlog}
          projectCount={projects.length}
          postCount={posts.length}
          bragSpecCount={bragSpecCount}
          resumeUrl={resumeUrl}
          headshotUrl={headshotUrl}
          contactEmail={profile?.contact_email ?? null}
        />
        <main>{children}</main>
        <Footer
          fullName={fullName}
          tagline={profile?.footer_headline ?? "Building Systems That Scale."}
          contactEmail={profile?.contact_email ?? null}
          socialLinks={profile?.social_links ?? []}
          showBlog={showBlog}
        />
        <FixedCtaButtons resumeUrl={resumeUrl} />
      </div>
    </SmoothScrollProvider>
  );
}
