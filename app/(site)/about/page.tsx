import type { Metadata } from "next";
import Link from "next/link";
import { getAllBragProjects } from "@/lib/data/brag-sheet";
import { ArrowUpRight } from "lucide-react";
import { getExperience } from "@/lib/data/experience";
import { getEducation } from "@/lib/data/education";
import { getCertifications } from "@/lib/data/certifications";
import { getSkillsGrouped } from "@/lib/data/skills";
import { getProfile } from "@/lib/data/profile";
import { getMediaUrl } from "@/lib/supabase/storage";
import { SectionRule } from "@/components/site/SectionRule";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Ayodele John's 5+ years of software engineering experience in backend systems, applied AI, cloud engineering and full-stack products.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "Resume — Ayodele John",
    description:
      "Ayodele John's 5+ years of software engineering experience in backend systems, applied AI, cloud engineering and full-stack products.",
    url: "/about",
    type: "profile",
  },
};

function formatDate(date: string | null) {
  if (!date) return null;
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function DescriptionList({ description }: { description: string | null }) {
  if (!description) return null;
  const lines = description
    .split("\n")
    .map((line) => line.replace(/^-\s*/, "").trim())
    .filter(Boolean);

  if (lines.length > 1) {
    return (
      <ul className="mt-4 space-y-2.5 text-[15px] leading-[1.6] text-white/75">
        {lines.map((line, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-2.5 h-px w-3 shrink-0 bg-cinema-sage"
            />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <p className="mt-3 text-[15px] leading-[1.65] text-white/75">
      {lines[0] ?? description}
    </p>
  );
}

export default async function AboutPage() {
  const [experience, education, certifications, skills, profile] =
    await Promise.all([
      getExperience(),
      getEducation(),
      getCertifications(),
      getSkillsGrouped(),
      getProfile(),
    ]);

  const resumeUrl = getMediaUrl(profile?.resume_path);
  const projectExperience = (await getAllBragProjects()).filter((project) =>
    ["sonaroid", "aedion", "bayflare", "appointless", "peopleflow-hrm", "hotel-property-management", "financial-ledger-service", "the99-web-modernization", "energy-monitoring-prototype"].includes(project.slug),
  );

  return (
    <section className="mx-auto max-w-[1640px] px-5 pt-32 pb-24 tablet:px-10 tablet:pt-40 desktop:px-12">
      <SectionRule left="Résumé" right="Experience & credentials" dot />

      <div className="flex flex-col gap-6 tablet:flex-row tablet:items-end tablet:justify-between">
        <h1 className="max-w-[780px] font-geist text-[clamp(42px,5.6vw,84px)] leading-[1.02] font-normal tracking-[-0.04em] text-white text-balance">
          Experience &amp; Engineering Stack.
        </h1>
        {resumeUrl && (
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[48px] w-fit items-center gap-2 rounded-[8px] bg-cinema-sage px-6 text-[14px] font-semibold text-cinema-deep transition-colors hover:bg-white"
          >
            <span>Download CV</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </div>

      <p className="mt-7 max-w-[75ch] text-[17px] leading-[1.65] text-white/75">
        Over five years of software engineering experience, with a focus on backend
        engineering, applied AI and cloud infrastructure. My work includes grounded
        AI assistants and retrieval pipelines, recommendation systems, AI-assisted
        news workflows and geospatial research services, alongside APIs, platforms
        and cloud deployments. I work across C# and ASP.NET Core, TypeScript/NestJS,
        Go, Python/FastAPI, Angular, React and Next.js. The career history below
        distinguishes employment from engineering projects and prototypes.
      </p>

      {experience.length > 0 && (
        <div className="mt-20">
          <SectionRule left="Experience" right="Career history" />
          <div className="border-t border-white/14">
            {experience.map((item) => (
              <article
                key={item.id}
                className="grid grid-cols-1 gap-6 border-b border-white/14 py-9 desktop:grid-cols-12 desktop:gap-8 desktop:py-11"
              >
                <div className="font-mono-code text-[12px] tracking-[0.04em] text-white/60 uppercase tabular-nums desktop:col-span-3">
                  <p>
                    {formatDate(item.start_date)} —{" "}
                    {formatDate(item.end_date) ?? "Present"}
                  </p>
                  {item.location && (
                    <p className="mt-1.5 text-white/45">{item.location}</p>
                  )}
                </div>

                <div className="desktop:col-span-4">
                  <p className="font-mono-code text-[12px] tracking-[0.05em] text-cinema-sage uppercase">
                    {item.company}
                  </p>
                  <h2 className="mt-2 font-geist text-[clamp(24px,2.4vw,34px)] leading-[1.1] font-medium tracking-[-0.03em] text-white">
                    {item.role}
                  </h2>
                </div>

                <div className="desktop:col-span-5">
                  <DescriptionList description={item.description} />
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {projectExperience.length > 0 && (
        <div className="mt-20">
          <SectionRule left="Project experience" right="Engineering evidence" />
          <p className="mb-7 max-w-[75ch] text-[15px] leading-[1.6] text-white/70">
            Selected engineering contributions, portfolio demonstrations and
            release-candidate work are presented separately from employment;
            each case study specifies its delivery stage.
          </p>
          <div className="grid grid-cols-1 gap-5 tablet:grid-cols-2 desktop:grid-cols-3">
            {projectExperience.map((project) => (
              <Link
                key={project.slug}
                href={`/brag-sheet/${project.slug}`}
                className="group rounded-2xl border border-white/12 bg-cinema-surface p-6 transition-colors hover:border-cinema-sage"
              >
                <p className="font-mono-code text-[11px] tracking-[0.05em] text-cinema-sage uppercase">{project.timeline}</p>
                <h2 className="mt-3 flex items-start justify-between gap-2 font-geist text-[22px] font-medium tracking-[-0.02em] text-white">
                  <span>{project.name}</span>
                  <ArrowUpRight size={17} aria-hidden="true" className="shrink-0 text-cinema-sage" />
                </h2>
                <p className="mt-3 text-[14px] leading-[1.6] text-white/75">{project.description}</p>
                <p className="mt-4 text-[13px] text-white/60">{project.subtitle}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {(education.length > 0 || certifications.length > 0) && (
        <div className="mt-20 grid grid-cols-1 gap-16 desktop:grid-cols-2">
          {education.length > 0 && (
            <div>
              <SectionRule left="Education" right="Academic foundation" />
              <div className="divide-y divide-white/12 border-y border-white/12">
                {education.map((item) => (
                  <div key={item.id} className="py-6">
                    <h2 className="font-geist text-[22px] font-medium tracking-[-0.02em] text-white">
                      {item.institution}
                    </h2>
                    <p className="mt-1 text-[15px] text-white/75">
                      {item.credential}
                    </p>
                    {(item.start_date || item.end_date) && (
                      <p className="mt-2 font-mono-code text-[12px] text-white/55 tabular-nums">
                        {formatDate(item.start_date)}
                        {item.start_date && item.end_date ? " — " : ""}
                        {formatDate(item.end_date)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {certifications.length > 0 && (
            <div>
              <SectionRule left="Certifications" right="Verified credentials" />
              <div className="divide-y divide-white/12 border-y border-white/12">
                {certifications.map((item) => (
                  <div key={item.id} className="py-6">
                    {item.credential_url ? (
                      <a
                        href={item.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 font-geist text-[22px] font-medium tracking-[-0.02em] text-white transition-colors hover:text-cinema-mint"
                      >
                        <span>{item.name}</span>
                        <ArrowUpRight
                          size={18}
                          aria-hidden="true"
                          className="text-cinema-sage transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </a>
                    ) : (
                      <h2 className="font-geist text-[22px] font-medium tracking-[-0.02em] text-white">
                        {item.name}
                      </h2>
                    )}
                    <p className="mt-1 text-[15px] text-white/75">
                      {item.issuer}
                    </p>
                    {item.issue_date && (
                      <p className="mt-2 font-mono-code text-[12px] text-white/55 tabular-nums">
                        {formatDate(item.issue_date)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {skills.length > 0 && (
        <div className="mt-20">
          <SectionRule left="Skills" right="Professional and project technologies" />
          <div className="grid grid-cols-1 gap-8 tablet:grid-cols-2 desktop:grid-cols-3">
            {skills.map((group) => (
              <div
                key={group.category}
                className="rounded-2xl border border-white/12 bg-cinema-surface p-6"
              >
                <h2 className="font-geist text-[20px] font-medium tracking-[-0.02em] text-white">
                  {group.category}
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item.id}
                      className="rounded-full border border-white/16 bg-white/[0.04] px-3.5 py-1.5 text-[13px] text-white/85 transition-colors hover:border-cinema-sage hover:text-cinema-mint"
                    >
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {experience.length === 0 &&
        education.length === 0 &&
        certifications.length === 0 &&
        skills.length === 0 && (
          <p className="mt-16 text-white/60">Resume details coming soon.</p>
        )}
    </section>
  );
}
