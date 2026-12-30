import { cn } from "@/lib/utils";

const GRADIENTS = [
  "from-[#222733] via-[#151820] to-[#0b0c0f]",
  "from-[#1d222c] via-[#13161d] to-[#0b0c0f]",
  "from-[#262b38] via-[#171a22] to-[#0b0c0f]",
  "from-[#1f242e] via-[#14171f] to-[#0b0c0f]",
];

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function GradientPlaceholder({
  seed,
  label,
  className,
}: {
  seed: string;
  label?: string;
  className?: string;
}) {
  const gradient = GRADIENTS[hashString(seed) % GRADIENTS.length];

  return (
    <div
      className={cn(
        "flex h-full w-full items-end bg-gradient-to-br p-6",
        gradient,
        className,
      )}
    >
      {label && (
        <span className="font-mono-code text-[12px] font-medium tracking-[0.06em] text-cinema-sage uppercase">
          {label}
        </span>
      )}
    </div>
  );
}
