import { cn } from "@/lib/utils";

type SectionRuleProps = {
  left: string;
  right?: string;
  dot?: boolean;
  tone?: "dark" | "sage" | "pale";
  className?: string;
};

// Architectural divider band: 1px hairline with left/right vertical ticks,
// an off-center crosshair at 62%, and optional status dot.
export function SectionRule({
  left,
  right,
  dot = false,
  tone = "dark",
  className,
}: SectionRuleProps) {
  void tone;
  const lineClass = "bg-white/16";
  const textClass = "text-white/70";
  const dotClass = "bg-cinema-sage";

  return (
    <div className={cn("relative mb-12 pt-4 tablet:mb-16", className)}>
      <div className={cn("relative h-px w-full", lineClass)}>
        <span
          aria-hidden="true"
          className={cn("absolute -top-[3px] left-0 h-[7px] w-px", lineClass)}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-[9px] left-[62%] hidden -translate-x-1/2 font-mono-code text-[12px] leading-none text-white/35 select-none tablet:block"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className={cn("absolute -top-[3px] right-0 h-[7px] w-px", lineClass)}
        />
      </div>

      <div
        className={cn(
          "mt-3 flex items-center justify-between gap-4 font-mono-code text-[11px] font-medium tracking-[0.06em] uppercase",
          textClass,
        )}
      >
        <span className="inline-flex items-center gap-2">
          {dot && (
            <span
              aria-hidden="true"
              className={cn("h-1.5 w-1.5 rounded-full", dotClass)}
            />
          )}
          <span>{left}</span>
        </span>
        {right && <span className="text-right">{right}</span>}
      </div>
    </div>
  );
}
