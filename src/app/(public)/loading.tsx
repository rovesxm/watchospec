export default function HomeLoading() {
  return (
    <div className="min-h-[85vh]">
      {/* Hero Skeleton matching HomeHero min-height & #0F3D2E surface */}
      <section
        aria-label="Loading WatchoSpec home"
        className="min-h-[340px] sm:min-h-[380px] border-b border-[var(--border-hairline)] bg-[#0F3D2E] text-[#FAF8F5]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex gap-2">
              <div className="h-6 w-44 rounded-[4px] bg-white/10" />
              <div className="h-6 w-28 rounded-[4px] bg-white/10" />
            </div>
            <div className="space-y-2.5">
              <div className="h-9 w-11/12 rounded-[4px] bg-white/15 sm:h-11" />
              <div className="h-9 w-2/3 rounded-[4px] bg-white/15 sm:h-11" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 rounded-[6px] bg-white/10" />
              ))}
            </div>
          </div>
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="h-64 w-64 rounded-full border border-[#D4AF37]/30 bg-black/20 sm:h-72 sm:w-72" />
          </div>
        </div>
      </section>

      {/* Featured Horology Lineup Skeleton */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="h-3.5 w-40 rounded-[4px] bg-[var(--bg-subtle)]" />
            <div className="h-8 w-72 rounded-[4px] bg-[var(--bg-subtle)]" />
          </div>
          <div className="h-9 w-44 rounded-[4px] bg-[var(--bg-subtle)]" />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <div>
                <div className="aspect-[4/3] w-full rounded-t-[5px] border-b border-[var(--border-hairline)] bg-[var(--watch-stage-bg,#F5F2EC)]" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-20 rounded-[4px] bg-[var(--bg-subtle)]" />
                  <div className="h-5 w-4/5 rounded-[4px] bg-[var(--bg-subtle)]" />
                  <div className="h-4 w-24 rounded-[4px] bg-[var(--bg-subtle)]" />
                </div>
              </div>
              <div className="h-10 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
