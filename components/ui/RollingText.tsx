"use client";

import { cn } from "@/lib/utils";

// Vertical text-roll hover animation inspired by editorial kinetic UI.
// Works seamlessly when placed inside a parent with Tailwind's `group` class
// or hovered directly.
export function RollingText({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex h-[1.25em] overflow-hidden align-middle leading-[1.25em]",
        className,
      )}
    >
      <span className="flex flex-col transition-transform duration-[380ms] ease-[cubic-bezier(0.82,0.08,0.29,1)] group-hover:-translate-y-1/2 hover:-translate-y-1/2">
        <span className="block h-[1.25em] leading-[1.25em]">{children}</span>
        <span
          aria-hidden="true"
          className="block h-[1.25em] leading-[1.25em]"
        >
          {children}
        </span>
      </span>
    </span>
  );
}
