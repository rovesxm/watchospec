import { Breadcrumb } from "@/components/ui";

export default function WatchesLoading() {
  return (
    <div className="mx-auto max-w-7xl min-h-[70vh] px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Watches" }]} />
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="editorial-kicker">Catalogue</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Watch Catalogue
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Filter traditional wristwatches by brand, INR price, movement, case
          diameter, category, and water resistance.
        </p>
      </div>

      {/* Search + Sort Bar Placeholder matching CatalogueClient */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="h-[62px] flex-1 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]" />
        <div className="h-[62px] w-48 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]" />
      </div>

      {/* Sidebar + 3-column aspect-[4/3] grid matching /watches layout height */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="h-[620px] rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5" />
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <div className="h-4 w-36 rounded-[4px] bg-[var(--bg-subtle)]" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 9 }).map((_, idx) => (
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
        </div>
      </div>
    </div>
  );
}
