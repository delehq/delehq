"use client";

import { WHATSAPP_NUMBER_DISPLAY, WHATSAPP_URL } from "@/lib/constants";

// Floating bottom-right circular WhatsApp quick-chat button matching the
// reference's dark sphere button, styled in Obsidian & Brushed Titanium.
// Opens WhatsApp directly with a structured pre-filled project inquiry template.
export function FixedCtaButtons({ resumeUrl }: { resumeUrl?: string | null }) {
  void resumeUrl;

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp (${WHATSAPP_NUMBER_DISPLAY})`}
      title={`WhatsApp · ${WHATSAPP_NUMBER_DISPLAY}`}
      className="fixed right-5 bottom-6 z-30 flex h-[52px] w-[52px] items-center justify-center rounded-full border border-white/18 bg-[radial-gradient(circle_at_30%_25%,#282d39_0%,#14171f_55%,#0b0c10_100%)] text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#d6dce6]/65 hover:text-[#e2e8f0] tablet:right-8 desktop:right-10"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
        <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1Zm0 0a5 5 0 0 0 5 5m0 0h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1Z" />
      </svg>
    </a>
  );
}
