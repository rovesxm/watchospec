export default function HomeLoading() {
  return (
    <div className="min-h-[85vh]">
      {/* Neutral editorial 55/45 split hero skeleton matching HomeHero + LiveWorldWatch */}
      <section
        aria-label="Loading WatchoSpec home"
        className="border-b border-black/10 bg-[var(--bg-primary)] dark:border-white/10"
      >
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-10 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[55fr_45fr] lg:items-center lg:gap-x-12 lg:gap-y-5">
            <div className="order-1 space-y-3 sm:space-y-4 lg:col-start-1 lg:row-start-1">
              <div className="h-3.5 w-48 rounded-full bg-[var(--bg-subtle)]" />
              <div className="h-14 w-4/5 rounded-xl bg-[var(--bg-subtle)] sm:h-16" />
              <div className="h-12 max-w-2xl rounded-xl bg-[var(--bg-subtle)] sm:h-14" />
            </div>
            <div className="order-2 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center">
              <div className="mx-auto h-[306px] w-full max-w-[400px] rounded-2xl border border-black/10 bg-[var(--bg-surface)] dark:border-white/10 sm:h-[388px]" />
            </div>
            <div className="order-3 space-y-4 lg:col-start-1 lg:row-start-2">
              <div className="flex gap-2 overflow-hidden">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-11 w-28 shrink-0 rounded-full bg-[var(--bg-subtle)]"
                  />
                ))}
              </div>
              <div className="h-4 w-64 rounded bg-[var(--bg-subtle)]" />
            </div>
          </div>
        </div>
      </section>

      {/* Pro Mode Spotlight Skeleton */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="h-20 rounded-2xl border border-[#B08D4F]/30 bg-[var(--bg-surface)]" />
      </div>

      {/* Featured Lineup Skeleton */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16 space-y-6">
        <div className="flex flex-col gap-3 border-b border-black/10 pb-4 dark:border-white/10 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="h-3.5 w-40 rounded bg-[var(--bg-subtle)]" />
            <div className="h-8 w-72 rounded bg-[var(--bg-subtle)]" />
          </div>
          <div className="h-9 w-44 rounded bg-[var(--bg-subtle)]" />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-black/10 bg-[var(--bg-surface)] dark:border-white/10"
            >
              <div>
                <div className="aspect-[4/3] w-full border-b border-black/10 bg-[#FFFFFF] dark:border-white/10 dark:bg-[#1A2622]" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-20 rounded bg-[var(--bg-subtle)]" />
                  <div className="h-5 w-4/5 rounded bg-[var(--bg-subtle)]" />
                  <div className="h-4 w-28 rounded bg-[var(--bg-subtle)]" />
                </div>
              </div>
              <div className="h-14 border-t border-black/10 bg-[var(--bg-surface)] dark:border-white/10" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
