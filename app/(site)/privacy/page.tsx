import type { Metadata } from "next";
import { SectionRule } from "@/components/site/SectionRule";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How DeleDev collects, uses, and protects information across deledev.com, email communications, and connected Google Workspace tools.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-[1440px] px-5 pt-32 pb-24 text-white tablet:px-10 tablet:pt-40 desktop:px-12">
      <SectionRule left="Legal" right="Updated December 19, 2026" dot />

      <div className="mb-16 max-w-[780px]">
        <h1 className="font-geist text-[clamp(42px,5.6vw,84px)] leading-[1.02] font-normal tracking-[-0.04em] text-white">
          Privacy Policy
        </h1>
        <p className="mt-5 max-w-[56ch] text-[17px] leading-[1.6] text-white/70">
          Plain-language details on what DeleDev collects, how communication and
          Google Workspace integrations operate, and how to opt out or request
          data removal.
        </p>
      </div>

      <div className="border-t border-white/14">
        <section className="grid grid-cols-1 gap-4 border-b border-white/14 py-9 desktop:grid-cols-12 desktop:gap-8">
          <h2 className="font-geist text-[22px] font-medium tracking-[-0.02em] text-white desktop:col-span-4">
            1. Who We Are
          </h2>
          <p className="max-w-[66ch] text-[16px] leading-[1.7] text-white/78 desktop:col-span-8">
            DeleDev (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) is a
            software engineering and technology solutions business based in
            Abuja, FCT, Nigeria, operating at{" "}
            <a
              href="https://www.deledev.com"
              className="text-cinema-mint underline"
            >
              https://www.deledev.com
            </a>
            . For privacy questions or data requests, contact{" "}
            <a
              href="mailto:info@deledev.com"
              className="text-cinema-mint underline"
            >
              info@deledev.com
            </a>
            .
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 border-b border-white/14 py-9 desktop:grid-cols-12 desktop:gap-8">
          <h2 className="font-geist text-[22px] font-medium tracking-[-0.02em] text-white desktop:col-span-4">
            2. Information We Collect
          </h2>
          <ul className="max-w-[66ch] list-disc space-y-3 pl-5 text-[16px] leading-[1.7] text-white/78 marker:text-cinema-sage desktop:col-span-8">
            <li>
              <strong className="text-white">Contact &amp; Newsletter Forms:</strong>{" "}
              Information you voluntarily submit (such as your name, email
              address, and message) when contacting us or subscribing to
              updates.
            </li>
            <li>
              <strong className="text-white">Website Analytics:</strong>{" "}
              Aggregate, privacy-focused page-view metrics without storing
              visitor IP addresses.
            </li>
            <li>
              <strong className="text-white">Business Communications:</strong>{" "}
              Publicly available business contact details and email
              correspondence related to software development opportunities and
              meeting scheduling.
            </li>
          </ul>
        </section>

        <section className="grid grid-cols-1 gap-4 border-b border-white/14 py-9 desktop:grid-cols-12 desktop:gap-8">
          <h2 className="font-geist text-[22px] font-medium tracking-[-0.02em] text-white desktop:col-span-4">
            3. How We Use Information
          </h2>
          <p className="max-w-[66ch] text-[16px] leading-[1.7] text-white/78 desktop:col-span-8">
            We use collected information solely to respond to inquiries, deliver
            requested newsletter updates, coordinate business discovery
            meetings, and operate our software engineering services. We do not
            sell personal data to third parties.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 border-b border-white/14 py-9 desktop:grid-cols-12 desktop:gap-8">
          <h2 className="font-geist text-[22px] font-medium tracking-[-0.02em] text-white desktop:col-span-4">
            4. Google API Services &amp; Limited Use
          </h2>
          <p className="max-w-[66ch] text-[16px] leading-[1.7] text-white/78 desktop:col-span-8">
            DeleDev uses private, owner-authorized Google OAuth integrations
            (Gmail read-only access and Google Calendar free/busy and event
            access) strictly to match replies on active business email threads
            and schedule mutually confirmed discovery meetings. Our use of
            information received from Google APIs adheres to the{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cinema-mint underline"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements. Google user data is never
            sold, used for advertising, or used to train generalized AI/ML
            models.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 border-b border-white/14 py-9 desktop:grid-cols-12 desktop:gap-8">
          <h2 className="font-geist text-[22px] font-medium tracking-[-0.02em] text-white desktop:col-span-4">
            5. Data Retention &amp; Opt-Out
          </h2>
          <p className="max-w-[66ch] text-[16px] leading-[1.7] text-white/78 desktop:col-span-8">
            Every business outreach email includes a one-click unsubscribe link.
            Unsubscribed addresses are added to our suppression list so they are
            not contacted again. Message bodies and research notes are subject
            to automated retention pruning. To request access, correction, or
            deletion of your information, email{" "}
            <a
              href="mailto:info@deledev.com"
              className="text-cinema-mint underline"
            >
              info@deledev.com
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
