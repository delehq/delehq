"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
  headshotUrl?: string | null;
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
  image: string;
  imagePosition?: string;
  imageFit?: "cover" | "contain";
};

function DrawerImageStage({
  activeItem,
}: {
  activeItem: DrawerItem;
}) {
  const isContain = activeItem.imageFit === "contain";

  return (
    <motion.div
      initial={{ clipPath: "inset(0% 0% 100% 0%)", opacity: 0.6 }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      transition={{ duration: 0.52, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="relative aspect-[16/9] w-full overflow-hidden rounded-[4px] bg-[#15171c]"
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={activeItem.id}
          initial={{ opacity: 0, scale: isContain ? 1.03 : 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {/* Seamless studio-matched blurred ambient fill when portrait is contained */}
          {isContain && (
            <Image
              src={activeItem.image}
              alt=""
              fill
              aria-hidden="true"
              sizes="(min-width: 810px) 520px, 90vw"
              className="scale-125 object-cover opacity-80 blur-2xl brightness-75"
            />
          )}

          <motion.div
            animate={{ scale: isContain ? [1, 1.02, 1] : [1, 1.045, 1] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="relative h-full w-full"
          >
            <Image
              src={activeItem.image}
              alt={activeItem.label}
              fill
              sizes="(min-width: 810px) 520px, 90vw"
              className={cn(
                isContain ? "object-contain object-bottom" : "object-cover",
                !isContain && (activeItem.imagePosition ?? "object-center"),
              )}
              priority
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Bottom dark gradient scrim + animated caption overlaid on bottom-left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0e11]/85 via-[#0d0e11]/15 to-transparent"
      />
      <div className="pointer-events-none absolute inset-x-4 bottom-3.5 z-10 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={activeItem.id}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="font-geist text-[13px] font-medium text-white/92 drop-shadow-xs"
          >
            {activeItem.caption}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function Navbar({
  brand,
  showBlog,
  projectCount,
  postCount,
  resumeUrl,
  headshotUrl,
  contactEmail,
}: NavbarProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const lenis = useLenis();

  const [open, setOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [scrollingDown, setScrollingDown] = useState(false);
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
      caption: `${projectCount || 6} shipped builds, from multi-tenant SaaS to fintech & AI.`,
      image: "/images/capabilities/fullstack.webp",
    },
    {
      id: "brag-sheet",
      href: "/brag-sheet",
      label: "Brag sheet",
      count: `[${padCount(bragSpecCount)}]`,
      caption: "Deep-dive architecture specs, engineering decisions & verified wins.",
      image: "/images/capabilities/backend.webp",
    },
    {
      id: "about",
      href: "/about",
      label: "Résumé",
      caption: "Ayodele John — experience, cloud & AI certifications, and stack.",
      image: headshotUrl ?? "/images/capabilities/cloud.webp",
      imageFit: headshotUrl ? "contain" : "cover",
    },
    {
      id: "process",
      href: "/#process",
      label: "My process",
      caption: "From complex ideas to dependable production software.",
      image: "/images/capabilities/cloud.webp",
    },
    {
      id: "pricing",
      href: "/#pricing",
      label: "Pricing",
      caption: "Transparent project scopes starting at $5,000 with clear milestones.",
      image: "/images/capabilities/fintech.webp",
    },
    ...(showBlog
      ? [
          {
            id: "blog",
            href: "/blog",
            label: "Writing",
            count: postCount > 0 ? `[${padCount(postCount)}]` : undefined,
            caption: "Architecture notes, AI automation & lessons from production.",
            image: "/images/capabilities/ai.webp",
          },
        ]
      : []),
    {
      id: "contact",
      href: "/#contact",
      label: "Contact",
      caption: "Have a product or automation system in mind? Let's scope it.",
      image: "/images/capabilities/ai.webp",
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

    let lastY = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      const vh = window.innerHeight || 800;
      const delta = y - lastY;

      if (y <= 40) {
        setScrollingDown(false);
      } else if (delta > 4) {
        setScrollingDown(true);
      } else if (delta < -4) {
        setScrollingDown(false);
      }
      lastY = y;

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
      {/* Top-right floating pill dock — DELE animates inward smoothly without expanding the status pill */}
      <header
        className={cn(
          "fixed top-3.5 right-3.5 z-50 transition-all duration-300 tablet:top-6 tablet:right-8 desktop:right-12",
          inFooter && !open
            ? "pointer-events-none -translate-y-4 opacity-0"
            : "translate-y-0 opacity-100",
        )}
      >
        <nav
          aria-label="Primary"
          className="flex w-auto items-center gap-1.5 rounded-[12px] border border-white/12 bg-[#0d0e11]/95 p-1.5 backdrop-blur-md tablet:rounded-[10px]"
        >
          {/* Brand wordmark — animates smoothly inward while scrolling down; slides back out when scrolling up, at top, or when menu is open */}
          <div
            aria-hidden={scrollingDown && !open}
            className={cn(
              "shrink-0 overflow-hidden transition-all duration-[420ms] ease-[cubic-bezier(0.3,0.9,0.2,1)]",
              scrollingDown && !open
                ? "pointer-events-none -mr-1.5 max-w-0 opacity-0"
                : "mr-0 max-w-[140px] opacity-100",
            )}
          >
            <Link
              href="/"
              tabIndex={scrollingDown && !open ? -1 : undefined}
              onClick={() => setOpen(false)}
              className="flex h-[42px] items-center px-3 font-display text-[14px] font-bold tracking-[0.04em] text-white uppercase whitespace-nowrap transition-colors hover:text-cinema-mint tablet:px-3.5"
            >
              {brand}
            </Link>
          </div>

          {/* Active scroll-spy / back-to-top platinum pill — compact natural width, never stretches */}
          <Link
            href="/"
            onClick={handleStatusClick}
            className="group relative flex h-[42px] shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-[8px] bg-cinema-sage px-4 text-[14px] font-semibold tracking-[-0.01em] text-cinema-deep whitespace-nowrap transition-colors hover:bg-white tablet:rounded-[7px]"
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
            {/* Inset section progress hairline */}
            {pastHero && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 bottom-1.5 left-3 h-[2px] overflow-hidden rounded-full bg-cinema-deep/20"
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
            className="group flex h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-[8px] bg-[#1e222b] px-4 text-[14px] font-medium text-white whitespace-nowrap transition-colors hover:bg-[#292f3b] tablet:rounded-[7px]"
          >
            {open ? (
              <X size={15} aria-hidden="true" />
            ) : (
              <Menu size={15} aria-hidden="true" />
            )}
            <RollingText>{open ? "Close" : "Menu"}</RollingText>
          </button>
        </nav>
      </header>

      {/* Right-side editorial push drawer matching reference UI & animated choreography */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="drawer-backdrop"
              data-lenis-prevent
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/68 backdrop-blur-xs"
            />
            <motion.aside
              id="cinema-nav-drawer"
              key="drawer-panel"
              data-lenis-prevent
              aria-label="Site navigation drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.44, ease: [0.76, 0, 0.24, 1] }}
              className="fixed top-0 right-0 z-40 flex h-full w-full max-w-[600px] flex-col justify-between overflow-y-auto overscroll-contain bg-[#0d0e11] px-6 pt-24 pb-8 text-white tablet:px-10"
            >
              <div>
                {/* Animated photographic/studio image stage at top of drawer */}
                <div className="mb-8">
                  <DrawerImageStage activeItem={activePreview} />
                </div>

                {/* Clean borderless oversized editorial links with masked staggered entrance */}
                <ul className="flex flex-col gap-1">
                  {drawerItems.map((item, idx) => {
                    const isHovered = item.id === activePreview.id;
                    return (
                      <li key={item.id} className="overflow-hidden">
                        <motion.div
                          initial={{ y: "105%", opacity: 0 }}
                          animate={{ y: "0%", opacity: 1 }}
                          exit={{ y: "40%", opacity: 0 }}
                          transition={{
                            delay: 0.1 + idx * 0.045,
                            duration: 0.42,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <Link
                            href={item.href}
                            onMouseEnter={() => setHoveredId(item.id)}
                            onFocus={() => setHoveredId(item.id)}
                            onClick={() => setOpen(false)}
                            className={cn(
                              "group inline-flex items-start gap-2 py-1 transition-all duration-200",
                              isHovered ? "translate-x-1.5" : "translate-x-0",
                            )}
                          >
                            <span
                              className={cn(
                                "font-geist text-[clamp(34px,4.2vw,54px)] leading-[1.1] font-medium tracking-[-0.04em] transition-colors duration-200",
                                isHovered
                                  ? "text-white"
                                  : "text-white/42 hover:text-white",
                              )}
                            >
                              {item.label}
                            </span>
                            {item.count && (
                              <span
                                className={cn(
                                  "mt-2 font-mono-code text-[12px] transition-colors duration-200",
                                  isHovered
                                    ? "text-[#d6dce6]"
                                    : "text-white/35",
                                )}
                              >
                                {item.count}
                              </span>
                            )}
                          </Link>
                        </motion.div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Clean quiet footer row matching reference */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.34, duration: 0.32 }}
                className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6"
              >
                <div className="flex flex-wrap items-center gap-5 font-geist text-[13px] text-white/55">
                  <Link
                    href="/#faq"
                    onClick={() => setOpen(false)}
                    className="transition-colors hover:text-white"
                  >
                    FAQ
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
                      className="transition-colors hover:text-white"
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
                    className="group inline-flex items-center gap-1.5 rounded-[7px] bg-cinema-sage px-3.5 py-2 text-[12px] font-semibold text-cinema-deep transition-colors hover:bg-white"
                  >
                    <RollingText>Download CV</RollingText>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                )}
              </motion.div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
