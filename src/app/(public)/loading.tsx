export default function HomeLoading() {
  return (
    <div className="min-h-[85vh]">
      {/* Neutral minimal hero skeleton matching HomeHero */}
      <section
        aria-label="Loading WatchoSpec home"
        className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]"
      >
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:py-11 space-y-5">
          <div className="mx-auto h-9 w-3/4 rounded-[6px] bg-[var(--bg-subtle)] sm:h-10" />
          <div className="mx-auto h-11 max-w-2xl rounded-full bg-[var(--bg-subtle)]" />
          <div className="flex flex-wrap justify-center gap-2 pt-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-7 w-28 rounded-full bg-[var(--bg-subtle)]" />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Lineup Skeleton */}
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
              className="flex flex-col justify-between rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <div>
                <div className="aspect-square w-full rounded-t-[7px] border-b border-[var(--border-hairline)] bg-[var(--watch-stage-bg,#F5F5F7)]" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-20 rounded-[4px] bg-[var(--bg-subtle)]" />
                  <div className="h-5 w-4/5 rounded-[4px] bg-[var(--bg-subtle)]" />
                  <div className="h-4 w-28 rounded-[4px] bg-[var(--bg-subtle)]" />
                </div>
              </div>
              <div className="h-11 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
