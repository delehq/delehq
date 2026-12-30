"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

// Minimal bottom-right quick-contact trigger matching the reference's
// circular floating dock. Auto-hides cleanly on the Hero (which already has
// a bottom-right Start a project CTA), Contact section, and Footer, and sits
// below the z-40 navigation drawer so it never overlaps open menu links.
export function FixedCtaButtons({ resumeUrl }: { resumeUrl?: string | null }) {
  void resumeUrl;
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const targets = [
      document.getElementById("hero-section"),
      document.getElementById("site-footer"),
      document.getElementById("contact"),
    ].filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) {
      return;
    }

    const states = new Map<Element, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          states.set(entry.target, entry.isIntersecting);
        }
        setHidden([...states.values()].some(Boolean));
      },
      { threshold: 0.1 },
    );

    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <Link
      href="/#contact"
      aria-label="Start a project conversation"
      title="Let's talk"
      className={cn(
        "fixed right-5 bottom-6 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#0d0e11]/90 text-cinema-sage backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-white hover:text-white tablet:right-8 desktop:right-12",
        hidden && "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <MessageSquare size={18} aria-hidden="true" />
    </Link>
  );
}
