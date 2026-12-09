import "./explore.css";

export default function ExploreLoading() {
  return (
    <div className="v-exp-root flex min-h-screen">
      <div className="v-exp-stars" aria-hidden="true" />

      {/* Sidebar Skeleton */}
      <aside className="v-exp-sidebar hidden w-[72px] shrink-0 flex-col justify-between p-3 lg:flex">
        <div className="space-y-5">
          <div className="mx-auto h-8 w-8 animate-pulse rounded-xl bg-white/10" />
          <div className="space-y-2">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="h-9 w-full animate-pulse rounded-xl bg-white/[0.06]"
              />
            ))}
          </div>
        </div>
        <div className="mx-auto h-10 w-10 animate-pulse rounded-xl bg-white/[0.07]" />
      </aside>

      {/* Main Column Skeleton */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="v-exp-topbar flex h-[68px] items-center justify-between gap-4 px-4 sm:px-7">
          <div className="h-10 w-full max-w-[540px] animate-pulse rounded-full bg-white/[0.07]" />
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 animate-pulse rounded-full bg-purple-500/30" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/10" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/10" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1380px] space-y-6 px-4 pb-10 pt-6 sm:px-7">
          <div className="space-y-2">
            <div className="h-9 w-36 animate-pulse rounded-xl bg-white/10" />
            <div className="h-4 w-72 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="flex gap-2 pt-2">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-8 w-24 shrink-0 animate-pulse rounded-full bg-white/[0.07]"
                />
              ))}
            </div>
          </div>

          <div className="h-56 w-full animate-pulse rounded-[22px] border border-purple-400/20 bg-white/[0.06]" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[16/11] animate-pulse rounded-[18px] bg-white/[0.06]"
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-2xl bg-white/[0.06]"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
