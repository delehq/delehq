import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono, Unbounded } from "next/font/google";
import { SITE_URL } from "@/lib/constants";
import { getProfile } from "@/lib/data/profile";
import { getCertifications } from "@/lib/data/certifications";
import { getMediaUrl } from "@/lib/supabase/storage";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo-sans",
  subsets: ["latin"],
});

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const unbounded = Unbounded({
  variable: "--font-unbounded-display",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const title = "Ayodele John — Software Engineer | Backend, Applied AI & Cloud";
const description =
  "Ayodele John is a software engineer with 5+ years of experience in backend engineering, applied AI, cloud infrastructure and full-stack development.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: "%s — Ayodele John",
  },
  description,
  keywords: [
    "Ayodele John",
    "software engineer",
    "frontend engineer",
    "backend engineer",
    "applied AI engineer",
    "RAG engineer",
    "LLM integration",
    "AI workflow automation",
    "cloud and DevOps engineering",
    "mobile app developer",
    "React Native developer",
    "cloud engineer",
    "cloud infrastructure engineer",
    "full stack developer",
    "NestJS developer",
    "C# developer",
    "ASP.NET Core developer",
    ".NET software engineer",
    "Go backend engineer",
    "Angular developer",
    "Next.js developer",
    "DeleDev",
    "engineering brag sheet",
    "fintech backend engineer",
    "multi-tenant SaaS architect",
  ],
  authors: [{ name: "Ayodele John", url: SITE_URL }],
  creator: "Ayodele John",
  publisher: "Ayodele John",
  category: "technology",
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [{ url: "/rss.xml", title: "Ayodele John — Blog" }],
    },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Ayodele John",
    title,
    description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#0d0e11",
  colorScheme: "dark",
};

// Structured data (Person + Sonaroid Organization + WebSite + ProfilePage) for
// search engines and AI crawlers. See node_modules/next/dist/docs/01-app/02-guides/json-ld.md
// for why this is a native <script> tag rather than next/script, and why the
// payload is sanitized before being injected via dangerouslySetInnerHTML.
//
// name/image/email/address/sameAs are pulled from the live `profile` row (the
// same one /admin/profile edits) so this stays in sync automatically — the
// hardcoded values below are fallbacks for when a field hasn't been filled in
// yet. Everything else (credentials, offers, knowsAbout, worksFor) is curated
// SEO copy that isn't part of the profile model, so it stays static here.
// This used to be duplicated by a second, simpler Person block on the
// homepage (app/(site)/page.tsx) that disagreed with this one — that block
// was removed in favor of this single, canonical one.
const FALLBACK_SAME_AS = [
  "https://www.linkedin.com/in/john-ayodele-dev/",
  "https://github.com/delehq",
  "https://x.com/dele_dev",
  "https://www.instagram.com/jirovahq",
];

const FALLBACK_CREDENTIALS = [
  {
    "@type": "EducationalOccupationalCredential",
    name: "Claude Academy: AI Fluency: Framework and foundations",
    credentialCategory: "certification",
    dateCreated: "2026-12",
    recognizedBy: { "@type": "Organization", name: "Anthropic" },
  },
  {
    "@type": "EducationalOccupationalCredential",
    name: "Claude Academy: Claude 101",
    credentialCategory: "certification",
    dateCreated: "2026-12",
    recognizedBy: { "@type": "Organization", name: "Anthropic" },
  },
  {
    "@type": "EducationalOccupationalCredential",
    name: "AWS Certified Developer - Associate",
    credentialCategory: "certification",
    dateCreated: "2024-01",
    recognizedBy: { "@type": "Organization", name: "Amazon Web Services" },
  },
  {
    "@type": "EducationalOccupationalCredential",
    name: "Google Associate Cloud Engineer",
    credentialCategory: "certification",
    dateCreated: "2023-01",
    recognizedBy: { "@type": "Organization", name: "Google Cloud" },
  },
  {
    "@type": "EducationalOccupationalCredential",
    name: "Certified ScrumMaster",
    credentialCategory: "certification",
    dateCreated: "2023-01",
    recognizedBy: { "@type": "Organization", name: "Scrum Alliance" },
  },
];

async function buildJsonLd() {
  const [profile, certifications] = await Promise.all([
    getProfile(),
    getCertifications(),
  ]);
  const headshotUrl = getMediaUrl(profile?.headshot_path);
  const sameAs = (profile?.social_links ?? [])
    .filter((s) => s.url && s.url !== "#")
    .map((s) => s.url);

  const hasCredential =
    certifications.length > 0
      ? certifications.map((cert) => ({
          "@type": "EducationalOccupationalCredential",
          name: cert.name,
          credentialCategory: "certification",
          ...(cert.issue_date && { dateCreated: cert.issue_date.slice(0, 7) }),
          ...(cert.issuer && {
            recognizedBy: { "@type": "Organization", name: cert.issuer },
          }),
          ...(cert.credential_url && { url: cert.credential_url }),
        }))
      : FALLBACK_CREDENTIALS;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://www.deledev.com/#person",
        name: profile?.full_name ?? "Ayodele John",
        alternateName: "John Ayodele Miracle",
        url: "https://www.deledev.com/",
        // Falls back to the dynamic OG image (app/opengraph-image.tsx) when
        // no headshot has been uploaded — there's no static /og-image.jpg in
        // this project.
        image: headshotUrl ?? `${SITE_URL}/opengraph-image`,
        description:
          "Software engineer with over five years of development experience, focused on backend systems, applied AI and cloud engineering. Work spans C# and ASP.NET Core, TypeScript/NestJS, Go, Python, APIs, grounded RAG and model integrations, recommendations, geospatial data, cloud infrastructure, web and mobile products.",
        jobTitle: "Software Engineer",
        email: `mailto:${profile?.contact_email ?? "info@deledev.com"}`,
        worksFor: { "@id": "https://sonaroid.io/#organization" },
        alumniOf: [
          { "@type": "CollegeOrUniversity", name: "University of Benin" },
          { "@type": "EducationalOrganization", name: "Xoft Tech Academy" },
        ],
        hasCredential,
        knowsAbout: [
          "Backend Engineering",
          "Applied AI Engineering",
          "Cloud Engineering",
          "Frontend Engineering",
          "Full-Stack Development",
          "Mobile App Development",
          "Cloud Server Engineering",
          "C#",
          "ASP.NET Core",
          "Entity Framework Core",
          "Go",
          "Python",
          "FastAPI",
          "Angular",
          "NestJS",
          "Node.js",
          "TypeScript",
          "PostgreSQL",
          "MongoDB",
          "React",
          "Next.js",
          "React Native",
          "GraphQL",
          "REST APIs",
          "Microservices Architecture",
          "AWS",
          "Azure",
          "Cloudflare",
          "Retrieval-augmented Generation",
          "Hybrid Retrieval and Reranking",
          "LLM Integration",
          "Recommendation Systems",
          "AI Workflow Automation",
          "Geospatial Data Processing",
          "Computer Vision",
          "Docker",
          "Kubernetes",
          "CI/CD",
          "Fintech and Payments Systems",
          "AI and Machine Learning Integration",
          "Data Engineering",
        ],
        knowsLanguage: "en",
        sameAs: sameAs.length > 0 ? sameAs : FALLBACK_SAME_AS,
        makesOffer: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Frontend Web Development",
              serviceType: "Software Development",
              description:
                "Responsive web applications and interfaces built with React, Next.js, Angular and TypeScript.",
              provider: { "@id": "https://www.deledev.com/#person" },
              areaServed: "Worldwide (Remote)",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Mobile App Development",
              serviceType: "Software Development",
              description:
                "Cross-platform mobile applications built with React Native and integrated with backend APIs.",
              provider: { "@id": "https://www.deledev.com/#person" },
              areaServed: "Worldwide (Remote)",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Backend & API Engineering",
              serviceType: "Software Development",
              description:
                "Backend systems in NestJS, C#/.NET, Go and Python, with REST and GraphQL APIs and modular architecture.",
              provider: { "@id": "https://www.deledev.com/#person" },
              areaServed: "Worldwide (Remote)",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Fintech & Payments Systems",
              serviceType: "Software Development",
              description:
                "Multi-currency subscription billing, payment gateway integration (Paystack, Flutterwave), FX-rate locking, earnings ledgers, and withdrawal state machines.",
              provider: { "@id": "https://www.deledev.com/#person" },
              areaServed: "Worldwide (Remote)",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Full-Stack Product Delivery",
              serviceType: "Software Development",
              description:
                "End-to-end product builds spanning .NET and NestJS backends and Angular, React, Next.js and React Native frontends.",
              provider: { "@id": "https://www.deledev.com/#person" },
              areaServed: "Worldwide (Remote)",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Applied AI Engineering",
              serviceType: "Software Development",
              description:
                "Grounded AI assistants, retrieval-augmented generation, hybrid search and reranking, recommendation systems, AI workflows and computer-vision integration.",
              provider: { "@id": "https://www.deledev.com/#person" },
              areaServed: "Worldwide (Remote)",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Cloud Engineering & DevOps",
              serviceType: "IT Consulting",
              description:
                "Cloud infrastructure and deployment across AWS, Azure and Cloudflare, containerized services with Docker and Kubernetes, cloud storage and CI/CD delivery.",
              provider: { "@id": "https://www.deledev.com/#person" },
              areaServed: "Worldwide (Remote)",
            },
          },
        ],
      },
      {
        "@type": "Organization",
        "@id": "https://sonaroid.io/#organization",
        name: "Sonaroid",
        url: "https://sonaroid.io/",
        description:
          "Provider of authentic data and deep insights into Africa's energy industry, delivered through a multi-currency subscription platform.",
        employee: { "@id": "https://www.deledev.com/#person" },
      },
      {
        "@type": "WebSite",
        "@id": "https://www.deledev.com/#website",
        url: "https://www.deledev.com/",
        name: "Ayodele John — Software Engineer",
        description:
          "Portfolio of Ayodele John, a software engineer focused on backend systems, applied AI and cloud engineering, with full-stack web and mobile experience.",
        inLanguage: "en",
        publisher: { "@id": "https://www.deledev.com/#person" },
      },
      {
        "@type": "ProfilePage",
        "@id": "https://www.deledev.com/#profilepage",
        url: "https://www.deledev.com/",
        name: "Ayodele John — Software Engineer",
        isPartOf: { "@id": "https://www.deledev.com/#website" },
        mainEntity: { "@id": "https://www.deledev.com/#person" },
      },
    ],
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = await buildJsonLd();

  return (
    <html
      lang="en"
      className={`${archivo.variable} ${geist.variable} ${geistMono.variable} ${unbounded.variable}`}
    >
      <body className="bg-[#0d0e11] text-[#f4f6fa] font-geist antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
