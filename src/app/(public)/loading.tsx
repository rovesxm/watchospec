export default function HomeLoading() {
  return (
    <div className="min-h-[85vh]">
      {/* Hero Skeleton matching HeroCarousel min-height & #16302B surface */}
      <section
        aria-label="Loading featured highlights"
        className="min-h-[540px] sm:min-h-[580px] lg:min-h-[600px] border-b border-[var(--border-hairline)] bg-[#16302B] text-[#F7F4EE]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
          <div className="min-h-[260px] sm:min-h-[300px] space-y-5 lg:col-span-7">
            <div className="h-5 w-48 rounded-[4px] bg-[#21453E]" />
            <div className="space-y-2.5">
              <div className="h-10 w-11/12 rounded-[4px] bg-[#21453E] sm:h-12" />
              <div className="h-10 w-3/4 rounded-[4px] bg-[#21453E] sm:h-12" />
            </div>
            <div className="space-y-2 max-w-2xl">
              <div className="h-4 w-full rounded-[4px] bg-[#21453E]/80" />
              <div className="h-4 w-5/6 rounded-[4px] bg-[#21453E]/80" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="h-10 w-40 rounded-[5px] bg-[#A8864A]/40" />
              <div className="h-10 w-36 rounded-[5px] bg-[#21453E]" />
            </div>
          </div>
          <div className="flex justify-center lg:col-span-5">
            <div className="h-64 w-64 rounded-full border border-[#A8864A]/30 bg-[#1D3E37] sm:h-72 sm:w-72" />
          </div>
        </div>
      </section>

      {/* Featured Horology Lineup Skeleton matching 4-col aspect-[4/3] grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="h-3.5 w-44 rounded-[4px] bg-[var(--bg-subtle)]" />
            <div className="h-8 w-80 rounded-[4px] bg-[var(--bg-subtle)]" />
            <div className="h-4 w-96 max-w-full rounded-[4px] bg-[var(--bg-subtle)]" />
          </div>
          <div className="h-9 w-48 rounded-[4px] bg-[var(--bg-subtle)]" />
        </div>

        <div className="h-[104px] rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]" />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <div>
                <div className="aspect-[4/3] w-full rounded-t-[5px] border-b border-[var(--border-hairline)] bg-[var(--watch-stage-bg,#F7F5F0)]" />
                <div className="space-y-2.5 p-4">
                  <div className="h-3 w-20 rounded-[4px] bg-[var(--bg-subtle)]" />
                  <div className="h-5 w-4/5 rounded-[4px] bg-[var(--bg-subtle)]" />
                  <div className="h-3 w-28 rounded-[4px] bg-[var(--bg-subtle)]" />
                  <div className="h-5 w-24 rounded-[4px] bg-[var(--bg-subtle)]" />
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--border-hairline)] px-4 py-2.5">
                <div className="h-4 w-20 rounded-[4px] bg-[var(--bg-subtle)]" />
                <div className="h-7 w-20 rounded-[4px] bg-[var(--bg-subtle)]" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
