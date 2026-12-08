export default function HomeLoading() {
  return (
    <div className="min-h-[85vh]">
      {/* Neutral split hero skeleton matching HomeHero + LiveWorldWatch */}
      <section
        aria-label="Loading WatchoSpec home"
        className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]"
      >
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-5 lg:col-span-7">
              <div className="h-10 w-4/5 rounded-[8px] bg-[var(--bg-subtle)] sm:h-12" />
              <div className="h-11 max-w-2xl rounded-full bg-[var(--bg-subtle)]" />
              <div className="flex flex-wrap gap-2 pt-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-7 w-28 rounded-full bg-[var(--bg-subtle)]"
                  />
                ))}
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="mx-auto h-[324px] w-full max-w-[340px] rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]" />
            </div>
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
                <div className="aspect-square w-full rounded-t-[7px] border-b border-[var(--border-hairline)] bg-[#F5F5F7] dark:bg-[#18181B]" />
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
