export default function ExploreLoading() {
  return (
    <div className="landing-page flex min-h-screen flex-col">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <div className="relative z-10 flex w-full flex-1 gap-4 py-5 pl-4 pr-4 sm:pr-6 lg:pr-8">
        <div className="hidden w-16 shrink-0 flex-col gap-3 lg:flex">
          <div className="h-9 w-9 animate-pulse rounded-xl bg-white/10" />
          <div className="mt-2 flex flex-col gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="h-10 w-10 animate-pulse rounded-xl bg-white/5"
              />
            ))}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-9 w-36 animate-pulse rounded-xl bg-white/10" />
              <div className="h-4 w-72 animate-pulse rounded-lg bg-white/5" />
            </div>
            <div className="flex gap-2.5">
              <div className="h-9 w-9 animate-pulse rounded-full bg-white/10" />
              <div className="h-9 w-9 animate-pulse rounded-full bg-white/10" />
            </div>
          </div>

          <div className="h-52 w-full animate-pulse rounded-2xl border border-indigo-400/20 bg-white/5" />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl border border-indigo-400/15 bg-white/5"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
