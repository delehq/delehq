export default function AdminLoading() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="mx-auto flex max-w-[1200px] flex-col gap-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] overflow-hidden bg-white/[0.06]"
      >
        <div className="cinema-loading-bar h-full w-2/5 bg-gradient-to-r from-transparent via-[#d6dce6] to-transparent" />
      </div>

      <div className="h-8 w-52 animate-pulse rounded-lg bg-white/[0.08]" />

      <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-white/10 bg-[#15171c]"
          />
        ))}
      </div>

      <div className="h-72 animate-pulse rounded-2xl border border-white/10 bg-[#15171c]" />
    </div>
  );
}
