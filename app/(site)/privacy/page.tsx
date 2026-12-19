import type { Metadata } from "next";
import { H1b, H4, Body16, Label } from "@/components/ui/typography";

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
    <article className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      <Label className="text-black/50">Legal</Label>
      <H1b className="mt-3">Privacy Policy</H1b>
      <Body16 className="mt-4 text-black/60">
        Last updated: December 19, 2026
      </Body16>

      <div className="mt-10 space-y-8">
        <section>
          <H4>1. Who We Are</H4>
          <Body16 className="mt-2 text-black/70">
            DeleDev (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) is a
            software engineering and technology solutions business based in
            Abuja, FCT, Nigeria, operating at{" "}
            <a href="https://www.deledev.com" className="underline">
              https://www.deledev.com
            </a>
            . For privacy questions or data requests, contact{" "}
            <a href="mailto:info@deledev.com" className="underline">
              info@deledev.com
            </a>
            .
          </Body16>
        </section>

        <section>
          <H4>2. Information We Collect</H4>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <Body16 as="li" className="text-black/70">
              <strong>Contact &amp; Newsletter Forms:</strong> Information you
              voluntarily submit (such as your name, email address, and message)
              when contacting us or subscribing to updates.
            </Body16>
            <Body16 as="li" className="text-black/70">
              <strong>Website Analytics:</strong> Aggregate, privacy-focused
              page-view metrics without storing visitor IP addresses.
            </Body16>
            <Body16 as="li" className="text-black/70">
              <strong>Business Communications:</strong> Publicly available
              business contact details and email correspondence related to
              software development opportunities and meeting scheduling.
            </Body16>
          </ul>
        </section>

        <section>
          <H4>3. How We Use Information</H4>
          <Body16 className="mt-2 text-black/70">
            We use collected information solely to respond to inquiries, deliver
            requested newsletter updates, coordinate business discovery
            meetings, and operate our software engineering services. We do not
            sell personal data to third parties.
          </Body16>
        </section>

        <section>
          <H4>4. Google API Services &amp; Limited Use</H4>
          <Body16 className="mt-2 text-black/70">
            DeleDev uses private, owner-authorized Google OAuth integrations
            (Gmail read-only access and Google Calendar free/busy and event
            access) strictly to match replies on active business email threads
            and schedule mutually confirmed discovery meetings. Our use of
            information received from Google APIs adheres to the{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements. Google user data is never
            sold, used for advertising, or used to train generalized AI/ML
            models.
          </Body16>
        </section>

        <section>
          <H4>5. Data Retention &amp; Opt-Out</H4>
          <Body16 className="mt-2 text-black/70">
            Every business outreach email includes a one-click unsubscribe link.
            Unsubscribed addresses are added to our suppression list so they are
            not contacted again. Message bodies and research notes are subject
            to automated retention pruning. To request access, correction, or
            deletion of your information, email{" "}
            <a href="mailto:info@deledev.com" className="underline">
              info@deledev.com
            </a>
            .
          </Body16>
        </section>
      </div>
    </article>
  );
}
