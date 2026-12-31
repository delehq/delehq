export default function SiteLoading() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="relative min-h-[85svh] bg-[#0d0e11] px-5 pt-32 pb-24 text-white tablet:px-10 desktop:px-12"
    >
      {/* Top brushed-platinum progress sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] overflow-hidden bg-white/[0.06]"
      >
        <div className="cinema-loading-bar h-full w-2/5 bg-gradient-to-r from-transparent via-[#d6dce6] to-transparent" />
      </div>

      <div className="mx-auto max-w-[1200px]">
        <div className="h-3 w-40 animate-pulse rounded bg-white/10" />
        <div className="mt-5 h-14 w-3/4 max-w-[520px] animate-pulse rounded-lg bg-white/[0.08]" />
        <div className="mt-4 h-4 w-2/3 max-w-[440px] animate-pulse rounded bg-white/[0.06]" />

        <div className="mt-14 grid grid-cols-1 gap-4 tablet:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-xl border border-white/10 bg-[#15171c]"
            />
          ))}
        </div>

        <div className="mt-10 space-y-4 border-t border-white/10 pt-8">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-white/[0.08] bg-[#15171c]/70"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
