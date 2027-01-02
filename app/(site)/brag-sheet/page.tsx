import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";
import {
  getBragSummaryMetrics,
  getAllBragProjects,
  getTotalBragTopicCount,
} from "@/lib/data/brag-sheet";
import { getCertifications } from "@/lib/data/certifications";
import { BragSheetIndexClient } from "@/components/site/BragSheetIndexClient";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Brag Sheet — Engineering Wins & Architecture Specs",
  description:
    "Engineering brag sheet of Ayodele Miracle John (DeleDev): architecture specs, production outcomes and project-stage evidence across .NET, TypeScript, Go, Python, SaaS, fintech, AI and cloud.",
  keywords: [
    "Ayodele John brag sheet",
    "DeleDev engineering brag sheet",
    "software architecture specs",
    "fintech payments architecture",
    "multi-tenant SaaS engineering",
    "backend systems portfolio",
    "ASP.NET Core C# engineering",
    "Go backend engineering",
    "Angular business applications",
  ],
  alternates: {
    canonical: "/brag-sheet",
  },
  openGraph: {
    title: "Brag Sheet — Ayodele John (DeleDev)",
    description:
      "Production systems and documented engineering projects by Ayodele Miracle John, with technical decisions, delivery-stage boundaries and measurable results where established.",
    url: `${SITE_URL}/brag-sheet`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Brag Sheet — Ayodele John (DeleDev)",
    description:
      "Engineering wins, architecture specs, measurable outcomes, and verified cloud certifications.",
  },
};

function formatCertYear(dateStr: string | null) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export default async function BragSheetPage() {
  const projects = await getAllBragProjects();
  const totalSpecs = await getTotalBragTopicCount();
  const summaryMetrics = await getBragSummaryMetrics();
  const certifications = await getCertifications();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/brag-sheet#collection`,
        url: `${SITE_URL}/brag-sheet`,
        name: "Brag Sheet — Engineering Wins & Architecture Specs",
        description:
          "Engineering brag sheet documenting architecture, project delivery stage, measurable outcomes and verified certifications by Ayodele Miracle John (DeleDev).",
        author: { "@id": `${SITE_URL}/#person` },
        hasPart: projects.map((project) => ({
          "@type": "CollectionPage",
          name: project.name,
          url: `${SITE_URL}/brag-sheet/${project.slug}`,
          description: project.seoDescription,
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
        {/* Eyebrow & Display Title */}
        <div className="mb-14">
          <p className="font-mono-code text-[11px] tracking-[0.16em] text-[#d6dce6] uppercase">
            WINS, ARCHITECTURE &amp; HIGHLIGHTS · {projects.length} SYSTEMS ·{" "}
            {totalSpecs} SPECS
          </p>
          <h1 className="mt-4 font-geist text-[clamp(48px,8vw,96px)] leading-[0.98] font-medium tracking-[-0.055em] text-white">
            Brag Sheet<span className="text-[#d6dce6]">.</span>
          </h1>
          <p className="mt-6 max-w-[66ch] text-[16px] leading-[1.7] text-white/70">
            A living technical record of production systems and documented software
            projects across .NET, TypeScript, Go and Python. Case studies explain
            engineering decisions, tradeoffs, evidence and delivery-stage boundaries.
          </p>
        </div>

        {/* Measured Impact Telemetry Strip */}
        <div className="mb-16 grid grid-cols-1 gap-3 tablet:grid-cols-2 desktop:grid-cols-4">
          {summaryMetrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-white/10 bg-[#15171c] p-5"
            >
              <p className="font-geist text-[30px] leading-none font-semibold tracking-[-0.03em] text-white tabular-nums">
                {metric.value}
              </p>
              <p className="mt-2 font-mono-code text-[11px] tracking-[0.06em] text-[#d6dce6] uppercase">
                {metric.label}
              </p>
              <p className="mt-1.5 text-[12px] leading-[1.5] text-white/55">
                {metric.context}
              </p>
            </div>
          ))}
        </div>

        {/* Filterable Project Index */}
        <BragSheetIndexClient projects={projects} />

        {/* Verified Certifications & Credentials (live from Supabase) */}
        {certifications.length > 0 && (
          <div className="mt-20 border-t border-white/12 pt-14">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono-code text-[11px] tracking-[0.14em] text-[#d6dce6] uppercase">
                  VERIFIED CREDENTIALS
                </p>
                <h2 className="mt-2 font-geist text-[clamp(26px,3.2vw,38px)] leading-[1.1] font-medium tracking-[-0.035em] text-white">
                  Certifications &amp; Licenses<span className="text-[#d6dce6]">.</span>
                </h2>
              </div>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 font-mono-code text-[11px] tracking-[0.08em] text-white/65 uppercase transition-colors hover:text-[#e2e8f0]"
              >
                <span>Full résumé</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3.5 tablet:grid-cols-2 desktop:grid-cols-3">
              {certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#15171c] p-5 transition-colors hover:border-white/22"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-[#1c2028] text-[#d6dce6]">
                        <Award size={15} aria-hidden="true" />
                      </span>
                      {cert.issue_date && (
                        <span className="font-mono-code text-[11px] text-white/50 tabular-nums">
                          {formatCertYear(cert.issue_date)}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 font-geist text-[16px] leading-[1.35] font-medium text-white">
                      {cert.name}
                    </h3>
                    <p className="mt-1 text-[13px] text-white/60">
                      {cert.issuer}
                    </p>
                  </div>

                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1 font-mono-code text-[11px] tracking-[0.06em] text-[#d6dce6] uppercase transition-colors hover:text-white"
                    >
                      <span>Verify credential</span>
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom CTA Strip */}
        <div className="mt-20 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-white/12 bg-[#15171c] p-6 tablet:p-8">
          <div>
            <p className="font-mono-code text-[11px] tracking-[0.12em] text-[#d6dce6] uppercase">
              READY TO BUILD SOMETHING SERIOUS?
            </p>
            <p className="mt-2 max-w-[54ch] text-[16px] text-white/80">
              Need this level of architecture rigor for your SaaS platform,
              payment infrastructure, or AI operations workflow?
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/#contact"
              className="inline-flex h-[44px] items-center gap-2 rounded-[8px] bg-[#d6dce6] px-5 text-[13px] font-semibold text-[#0d0e11] transition-colors hover:bg-white"
            >
              <span>Scope a project</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link
              href="/work"
              className="inline-flex h-[44px] items-center gap-2 rounded-[8px] border border-white/16 bg-[#1c2028] px-5 text-[13px] font-medium text-white transition-colors hover:border-white/35"
            >
              <span>Visual case studies</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
