"use client";

import {
  Children,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type MobileSlideTrackProps = {
  children: ReactNode;
  ariaLabel: string;
  desktopGridClassName: string;
  slideClassName?: string;
};

export function MobileSlideTrack({
  children,
  ariaLabel,
  desktopGridClassName,
  slideClassName,
}: MobileSlideTrackProps) {
  const items = Children.toArray(children);
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const syncActiveSlide = useCallback(() => {
    const track = trackRef.current;
    if (!track || items.length <= 1) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 0) {
      setActiveIndex(0);
      return;
    }

    if (track.scrollLeft >= maxScroll - 4) {
      setActiveIndex(items.length - 1);
      return;
    }

    const slideNodes = Array.from(track.children) as HTMLElement[];
    const paddingLeft = Number.parseFloat(
      window.getComputedStyle(track).paddingLeft || "0",
    );
    const targetLeft = track.scrollLeft + paddingLeft;

    let closestIdx = 0;
    let closestDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < slideNodes.length; i++) {
      const dist = Math.abs(slideNodes[i].offsetLeft - targetLeft);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }
    setActiveIndex(closestIdx);
  }, [items.length]);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      syncActiveSlide();
    });
  }, [syncActiveSlide]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;

      const clamped = Math.max(0, Math.min(items.length - 1, index));
      const slideNode = track.children[clamped] as HTMLElement | undefined;
      if (!slideNode) return;

      const paddingLeft = Number.parseFloat(
        window.getComputedStyle(track).paddingLeft || "0",
      );
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      track.scrollTo({
        left: Math.max(0, slideNode.offsetLeft - paddingLeft),
        behavior: reducedMotion ? "auto" : "smooth",
      });
      setActiveIndex(clamped);
    },
    [items.length],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollToIndex(activeIndex - 1);
      }
    },
    [activeIndex, scrollToIndex],
  );

  const formatIndex = (value: number) => String(value).padStart(2, "0");

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className={cn(
          "cinema-no-scrollbar -mx-5 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto px-5 pb-1 scroll-px-5 tablet:mx-0 tablet:grid tablet:snap-none tablet:overflow-visible tablet:px-0 tablet:pb-0",
          desktopGridClassName,
        )}
      >
        {items.map((child, index) => (
          <div
            key={index}
            className={cn(
              "flex w-[86%] max-w-[360px] shrink-0 snap-start flex-col tablet:w-auto tablet:max-w-none tablet:shrink",
              slideClassName,
            )}
          >
            {child}
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <div className="mt-6 flex items-center justify-between gap-4 tablet:hidden">
          <div className="flex items-center gap-3">
            <span
              aria-live="polite"
              className="font-mono-code text-[11px] tracking-[0.06em] text-white/60 tabular-nums"
            >
              {formatIndex(activeIndex + 1)} / {formatIndex(items.length)}
            </span>
            <div className="flex items-center gap-1" role="tablist" aria-label={`${ariaLabel} slides`}>
              {items.map((_, index) => {
                const active = index === activeIndex;
                return (
                  <button
                    key={index}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Go to slide ${index + 1}`}
                    onClick={() => scrollToIndex(index)}
                    className="flex h-7 cursor-pointer items-center justify-center px-1"
                  >
                    <span
                      className={cn(
                        "block h-1.5 rounded-full transition-all duration-300",
                        active
                          ? "w-6 bg-cinema-sage"
                          : "w-1.5 bg-white/25 hover:bg-white/50",
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous slide"
              className={cn(
                "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-cinema-surface text-white transition-colors",
                activeIndex === 0
                  ? "cursor-not-allowed opacity-35"
                  : "hover:border-cinema-sage/50 hover:text-cinema-mint",
              )}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex >= items.length - 1}
              aria-label="Next slide"
              className={cn(
                "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-cinema-surface text-white transition-colors",
                activeIndex >= items.length - 1
                  ? "cursor-not-allowed opacity-35"
                  : "hover:border-cinema-sage/50 hover:text-cinema-mint",
              )}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
