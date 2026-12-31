"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowUp, ArrowUpRight, Menu, X } from "lucide-react";
import { RollingText } from "@/components/ui/RollingText";
import { getTotalBragTopicCount } from "@/lib/brag-sheet";
import { cn } from "@/lib/utils";

type NavbarProps = {
  brand: string;
  showBlog: boolean;
  projectCount: number;
  postCount: number;
  resumeUrl?: string | null;
  contactEmail?: string | null;
};

type SectionSpy = {
  id: string;
  label: string;
};

const HOME_SECTIONS: SectionSpy[] = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "approach", label: "Approach" },
  { id: "experience", label: "Experience" },
  { id: "process", label: "Process" },
  { id: "pricing", label: "Pricing" },
  { id: "testimonials", label: "Reviews" },
  { id: "thoughts", label: "Writing" },
  { id: "contact", label: "Contact" },
];

type DrawerItem = {
  id: string;
  href: string;
  label: string;
  count?: string;
  caption: string;
  eyebrow: string;
};

function DrawerVisualPreview({ activeId }: { activeId: string }) {
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-[#12141a]">
      {/* Architectural vector stage that morphs cleanly per hovered menu item */}
      <svg
        viewBox="0 0 640 360"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="nav-glow" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#d6dce6" stopOpacity="0.2" />
            <stop offset="65%" stopColor="#262c38" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0d0e11" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="#0d0e11" />
        <rect width="640" height="360" fill="url(#nav-glow)" />

        {/* Subtle structural frame */}
        <path
          d="M36 52V36H52 M588 36H604V52 M36 308V324H52 M588 324H604V308"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.2"
          fill="none"
        />

        {activeId === "work" && (
          <g stroke="#9aa5b4" fill="none">
            <rect x="130" y="72" width="380" height="216" rx="10" strokeWidth="1.2" strokeOpacity="0.45" />
            <rect x="164" y="96" width="312" height="168" rx="6" fill="rgba(214,220,230,0.06)" stroke="#e2e8f0" strokeWidth="1.4" />
            <line x1="164" y1="132" x2="476" y2="132" strokeOpacity="0.35" />
            <circle cx="186" cy="114" r="4" fill="#e2e8f0" stroke="none" />
            <circle cx="202" cy="114" r="4" fill="rgba(255,255,255,0.35)" stroke="none" />
            <rect x="192" y="154" width="128" height="84" rx="4" strokeOpacity="0.55" />
            <rect x="336" y="154" width="112" height="36" rx="4" fill="rgba(226,232,240,0.12)" strokeOpacity="0.7" />
            <rect x="336" y="202" width="112" height="36" rx="4" strokeOpacity="0.4" />
          </g>
        )}

        {activeId === "brag-sheet" && (
          <g stroke="#9aa5b4" fill="none">
            <rect x="128" y="72" width="120" height="216" rx="8" strokeOpacity="0.4" />
            <line x1="148" y1="104" x2="212" y2="104" stroke="#e2e8f0" strokeWidth="2" />
            <line x1="148" y1="136" x2="224" y2="136" strokeOpacity="0.45" />
            <line x1="148" y1="160" x2="204" y2="160" strokeOpacity="0.45" />
            <rect x="268" y="72" width="244" height="96" rx="8" fill="rgba(214,220,230,0.08)" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="292" y1="104" x2="452" y2="104" stroke="#e2e8f0" strokeWidth="1.6" />
            <line x1="292" y1="132" x2="480" y2="132" strokeOpacity="0.45" />
            <rect x="268" y="186" width="244" height="102" rx="8" strokeOpacity="0.4" />
            <line x1="268" y1="186" x2="268" y2="288" stroke="#e2e8f0" strokeWidth="3" />
            <line x1="292" y1="216" x2="462" y2="216" strokeOpacity="0.55" />
            <line x1="292" y1="244" x2="430" y2="244" strokeOpacity="0.4" />
          </g>
        )}

        {activeId === "about" && (
          <g stroke="#9aa5b4" fill="none">
            <line x1="140" y1="180" x2="500" y2="180" strokeOpacity="0.3" strokeWidth="1" />
            <circle cx="200" cy="180" r="18" fill="rgba(214,220,230,0.1)" strokeWidth="1.4" />
            <circle cx="320" cy="180" r="34" fill="rgba(226,232,240,0.12)" stroke="#e2e8f0" strokeWidth="1.5" />
            <circle cx="440" cy="180" r="24" fill="rgba(214,220,230,0.08)" strokeWidth="1.4" />
            <path d="M200 120V240 M320 96V264 M440 128V232" strokeOpacity="0.22" strokeDasharray="3 5" />
          </g>
        )}

        {activeId === "pricing" && (
          <g stroke="#9aa5b4" fill="none">
            <rect x="128" y="106" width="116" height="148" rx="8" strokeOpacity="0.4" />
            <rect x="262" y="80" width="116" height="200" rx="8" fill="rgba(214,220,230,0.14)" stroke="#e2e8f0" strokeWidth="1.6" />
            <rect x="396" y="106" width="116" height="148" rx="8" strokeOpacity="0.4" />
            <line x1="284" y1="126" x2="356" y2="126" stroke="#e2e8f0" strokeWidth="2" />
            <line x1="284" y1="152" x2="340" y2="152" strokeOpacity="0.5" />
            <line x1="284" y1="170" x2="348" y2="170" strokeOpacity="0.5" />
          </g>
        )}

        {activeId === "blog" && (
          <g stroke="#9aa5b4" fill="none">
            <rect x="172" y="76" width="296" height="208" rx="8" strokeOpacity="0.4" />
            <line x1="208" y1="124" x2="412" y2="124" stroke="#e2e8f0" strokeWidth="2" />
            <line x1="208" y1="158" x2="432" y2="158" strokeOpacity="0.45" />
            <line x1="208" y1="184" x2="394" y2="184" strokeOpacity="0.45" />
            <line x1="208" y1="210" x2="424" y2="210" strokeOpacity="0.45" />
            <line x1="208" y1="236" x2="332" y2="236" strokeOpacity="0.35" />
          </g>
        )}

        {activeId === "contact" && (
          <g stroke="#9aa5b4" fill="none">
            <circle cx="320" cy="180" r="96" strokeOpacity="0.22" />
            <circle cx="320" cy="180" r="60" strokeOpacity="0.42" />
            <circle cx="320" cy="180" r="24" fill="rgba(226,232,240,0.16)" stroke="#e2e8f0" strokeWidth="1.6" />
            <path d="M224 180H416 M320 84V276" strokeOpacity="0.25" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function Navbar({
  brand,
  showBlog,
  projectCount,
  postCount,
  resumeUrl,
  contactEmail,
}: NavbarProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const lenis = useLenis();

  const [open, setOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [inFooter, setInFooter] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("Home");
  const [sectionProgress, setSectionProgress] = useState<number>(0);
  const [hoveredId, setHoveredId] = useState<string>("work");

  const padCount = (n: number) => String(n).padStart(2, "0");
  const bragSpecCount = getTotalBragTopicCount();

  const drawerItems: DrawerItem[] = [
    {
      id: "work",
      href: "/work",
      label: "Selected work",
      count: projectCount > 0 ? `[${padCount(projectCount)}]` : undefined,
      eyebrow: "CASE STUDIES",
      caption: "Production web apps, mobile systems, APIs, and cloud platforms.",
    },
    {
      id: "brag-sheet",
      href: "/brag-sheet",
      label: "Brag sheet",
      count: `[${padCount(bragSpecCount)}]`,
      eyebrow: "ARCHITECTURE SPECS",
      caption: "Deep-dive engineering decisions, invariants, and verified wins.",
    },
    {
      id: "about",
      href: "/about",
      label: "Résumé",
      eyebrow: "TRACK RECORD",
      caption: "Experience, cloud certifications, and full-stack capabilities.",
    },
    {
      id: "pricing",
      href: "/#pricing",
      label: "Pricing",
      eyebrow: "ENGAGEMENTS",
      caption: "Transparent project scopes starting at $5,000 with clear milestones.",
    },
    ...(showBlog
      ? [
          {
            id: "blog",
            href: "/blog",
            label: "Writing",
            count: postCount > 0 ? `[${padCount(postCount)}]` : undefined,
            eyebrow: "ENGINEERING NOTES",
            caption: "Architecture decisions, AI automation, and lessons from production.",
          },
        ]
      : []),
    {
      id: "contact",
      href: "/#contact",
      label: "Contact",
      eyebrow: "START A BUILD",
      caption: "Have a product or automation system in mind? Let's scope it.",
    },
  ];

  const activePreview =
    drawerItems.find((item) => item.id === hoveredId) ?? drawerItems[0];

  // Lock background page & Lenis smooth-scroll + handle Escape when drawer is open
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [open, lenis]);

  // Scroll-spy + past-hero detection + footer auto-hide
  useEffect(() => {
    const computeRouteLabel = () => {
      if (pathname.startsWith("/work")) return "Work";
      if (pathname.startsWith("/brag-sheet")) return "Brag Sheet";
      if (pathname.startsWith("/about")) return "Résumé";
      if (pathname.startsWith("/blog")) return "Writing";
      if (pathname.startsWith("/privacy")) return "Privacy";
      return "Home";
    };

    const onScroll = () => {
      const y = window.scrollY;
      const vh = window.innerHeight || 800;

      setPastHero(y > vh * 0.55);

      const footer = document.getElementById("site-footer");
      if (footer) {
        const footerRect = footer.getBoundingClientRect();
        setInFooter(footerRect.top < vh * 0.45);
      } else {
        setInFooter(false);
      }

      if (!isHome) {
        setActiveSection(computeRouteLabel());
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        setSectionProgress(
          docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0,
        );
        return;
      }

      let currentLabel = "Home";
      let currentProgress = 0;
      const anchorLine = vh * 0.35;

      for (const sec of HOME_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorLine && rect.bottom > 80) {
          currentLabel = sec.label;
          const total = Math.max(1, rect.height);
          const passed = Math.min(total, Math.max(0, anchorLine - rect.top));
          currentProgress = passed / total;
        }
      }

      setActiveSection(currentLabel);
      setSectionProgress(currentProgress);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome, pathname]);

  function handleStatusClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (isHome && pastHero) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setOpen(false);
  }

  return (
    <>
      {/* Top-right floating pill dock */}
      <header
        className={cn(
          "fixed top-5 right-5 z-50 transition-all duration-300 tablet:top-6 tablet:right-8 desktop:right-12",
          inFooter && !open
            ? "pointer-events-none -translate-y-4 opacity-0"
            : "translate-y-0 opacity-100",
        )}
      >
        <nav
          aria-label="Primary"
          className="flex items-center gap-1.5 rounded-[10px] border border-white/12 bg-[#0d0e11]/95 p-1.5 backdrop-blur-md"
        >
          {/* Brand wordmark — collapses smoothly after scrolling past hero */}
          <div
            className={cn(
              "overflow-hidden transition-all duration-[420ms] ease-[cubic-bezier(0.3,0.9,0.2,1)]",
              pastHero && !open ? "max-w-0 opacity-0" : "max-w-[140px] opacity-100",
            )}
          >
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex h-[42px] items-center px-3.5 font-display text-[14px] font-bold tracking-[0.04em] text-white uppercase whitespace-nowrap transition-colors hover:text-cinema-mint"
            >
              {brand}
            </Link>
          </div>

          {/* Active scroll-spy / back-to-top sage pill */}
          <Link
            href="/"
            onClick={handleStatusClick}
            className="group relative flex h-[42px] items-center gap-1.5 overflow-hidden rounded-[7px] bg-cinema-sage px-4 text-[14px] font-semibold tracking-[-0.01em] text-cinema-deep transition-colors hover:bg-white"
          >
            {isHome && pastHero && (
              <ArrowUp
                size={14}
                strokeWidth={2.4}
                aria-hidden="true"
                className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5"
              />
            )}
            <RollingText>{activeSection}</RollingText>
            {/* Integrated section progress hairline */}
            {pastHero && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2.5px] bg-cinema-deep/15"
              >
                <span
                  className="block h-full bg-cinema-deep transition-[width] duration-75"
                  style={{ width: `${Math.round(sectionProgress * 100)}%` }}
                />
              </span>
            )}
          </Link>

          {/* Menu toggle button */}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls="cinema-nav-drawer"
            className="group flex h-[42px] cursor-pointer items-center gap-2 rounded-[7px] bg-[#1e222b] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#292f3b]"
          >
            <RollingText>{open ? "Close" : "Menu"}</RollingText>
            {open ? (
              <X size={16} aria-hidden="true" />
            ) : (
              <Menu size={16} aria-hidden="true" />
            )}
          </button>
        </nav>
      </header>

      {/* Right-side editorial push drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="drawer-backdrop"
              data-lenis-prevent
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs"
            />
            <motion.aside
              id="cinema-nav-drawer"
              key="drawer-panel"
              data-lenis-prevent
              aria-label="Site navigation drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 right-0 z-40 flex h-full w-full max-w-[600px] flex-col justify-between overflow-y-auto overscroll-contain border-l border-white/12 bg-[#0f1116] px-6 pt-24 pb-8 text-white tablet:px-10"
            >
              <div>
                {/* Dynamic hover preview card */}
                <div className="mb-6 hidden tablet:block">
                  <DrawerVisualPreview activeId={activePreview.id} />
                  <div className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="font-mono-code text-[11px] tracking-[0.06em] text-cinema-mint uppercase">
                      {activePreview.eyebrow}
                    </span>
                    <p className="text-right text-[13px] text-white/70">
                      {activePreview.caption}
                    </p>
                  </div>
                </div>

                {/* Oversized navigation links */}
                <ul className="flex flex-col border-t border-white/12">
                  {drawerItems.map((item, idx) => (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.06 + idx * 0.04,
                        duration: 0.32,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="border-b border-white/12"
                    >
                      <Link
                        href={item.href}
                        onMouseEnter={() => setHoveredId(item.id)}
                        onFocus={() => setHoveredId(item.id)}
                        onClick={() => setOpen(false)}
                        className="group flex items-baseline justify-between py-4 transition-all duration-200 hover:pl-3"
                      >
                        <span className="flex items-start gap-2">
                          <span className="font-geist text-[clamp(30px,4vw,52px)] leading-[1.08] font-normal tracking-[-0.04em] text-white/70 transition-colors group-hover:text-white">
                            {item.label}
                          </span>
                          {item.count && (
                            <span className="mt-1 font-mono-code text-[12px] text-cinema-sage">
                              {item.count}
                            </span>
                          )}
                        </span>
                        <ArrowUpRight
                          size={22}
                          aria-hidden="true"
                          className="shrink-0 text-white/35 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cinema-mint"
                        />
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Drawer footer utilities */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
                <div className="flex flex-wrap items-center gap-5 font-mono-code text-[11px] tracking-[0.06em] text-white/65 uppercase">
                  <Link
                    href="/#process"
                    onClick={() => setOpen(false)}
                    className="transition-colors hover:text-white"
                  >
                    Process
                  </Link>
                  <Link
                    href="/privacy"
                    onClick={() => setOpen(false)}
                    className="transition-colors hover:text-white"
                  >
                    Privacy
                  </Link>
                  {contactEmail && (
                    <a
                      href={`mailto:${contactEmail}`}
                      className="transition-colors hover:text-cinema-mint"
                    >
                      {contactEmail}
                    </a>
                  )}
                </div>

                {resumeUrl && (
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 rounded-[7px] bg-cinema-sage px-4 py-2 text-[13px] font-semibold text-cinema-deep transition-colors hover:bg-white"
                  >
                    <RollingText>Download CV</RollingText>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
