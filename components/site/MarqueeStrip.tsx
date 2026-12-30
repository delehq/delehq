import { cn } from "@/lib/utils";

type MarqueeStripProps = {
  items: string[];
  reverse?: boolean;
  tone?: "dark" | "sage";
  className?: string;
};

export function MarqueeStrip({
  items,
  reverse = false,
  tone = "dark",
  className,
}: MarqueeStripProps) {
  void tone;
  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "cinema-marquee-wrap overflow-hidden border-y border-white/12 py-5 text-white/85 select-none tablet:py-7",
        className,
      )}
    >
      <div
        className={
          reverse ? "cinema-marquee-track-reverse" : "cinema-marquee-track"
        }
      >
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex shrink-0 items-center">
            <span className="font-geist text-[clamp(38px,5.2vw,84px)] leading-none font-normal tracking-[-0.04em] whitespace-nowrap">
              {label}
            </span>
            <span className="mx-6 font-geist text-[clamp(26px,3vw,42px)] leading-none font-light text-white/40 tablet:mx-10">
              +
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
