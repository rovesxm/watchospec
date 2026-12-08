"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Ruler, Scale, Search, Store, Watch, X } from "lucide-react";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import { LiveWorldWatch } from "./LiveWorldWatch";

interface SearchWatchResult {
  id: string;
  slug: string;
  name: string;
  reference_number: string | null;
  price_inr: number | null;
  brand: { name: string; slug: string };
}

interface SearchBrandResult {
  id: string;
  slug: string;
  name: string;
  country: string | null;
}

export function HomeHero({
  totalWatches,
  totalBrands,
}: {
  totalWatches: number;
  totalBrands: number;
}) {
  const router = useRouter();
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebouncedValue(query, 250);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [results, setResults] = React.useState<{
    watches: SearchWatchResult[];
    brands: SearchBrandResult[];
  }>({ watches: [], brands: [] });

  React.useEffect(() => {
    const q = debouncedQuery.trim();
    if (!q) {
      setResults({ watches: [], brands: [] });
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    fetch(
      `/api/watches/search?q=${encodeURIComponent(q)}&includeBrands=1&limit=6`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setResults({
          watches: Array.isArray(data.watches) ? data.watches : [],
          brands: Array.isArray(data.brands) ? data.brands : [],
        });
        setLoading(false);
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === "AbortError") return;
        setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  React.useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    setOpen(false);
    router.push(clean ? `/watches?q=${encodeURIComponent(clean)}` : "/watches");
  };

  const showDropdown =
    open &&
    query.trim().length > 0 &&
    (loading || results.watches.length > 0 || results.brands.length > 0);

  return (
    <section
      aria-label="WatchoSpec Hero, Search, Live World-Time Watch & Quick Navigation"
      className="border-b border-black/10 bg-[var(--bg-primary)] dark:border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-10 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[55fr_45fr] lg:items-center lg:gap-x-12 lg:gap-y-5">
          {/* Block A: Eyebrow, H1, Subtext & Search Bar */}
          <div className="order-1 space-y-3 sm:space-y-4 lg:col-start-1 lg:row-start-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              India&apos;s Horology Index · Verified INR Context
            </p>

            <h1 className="font-editorial text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.01em] text-[var(--text-primary)] sm:text-4xl lg:text-[clamp(2rem,5vw,3.5rem)]">
              Compare{" "}
              <span className="text-[var(--accent-gold)] tabular-nums">
                {totalWatches.toLocaleString("en-IN")}
              </span>{" "}
              Authentic Watches in India.
            </h1>

            <p className="hidden max-w-xl text-[15px] leading-[1.5] text-[var(--text-secondary)] sm:block sm:text-base">
              Objective SpecoScore ratings, transparent INR retail pricing, and
              verified specs across traditional watchmakers.
            </p>

            {/* Tall Search Bar */}
            <div ref={wrapperRef} className="relative max-w-2xl">
              <form onSubmit={handleSubmit} className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-4 h-4 w-4 text-[var(--accent-gold)]"
                  strokeWidth={1.5}
                />
                <input
                  type="search"
                  value={query}
                  onFocus={() => setOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setOpen(true);
                  }}
                  placeholder="Search by brand, model, or reference..."
                  aria-label="Search by brand, model, or reference"
                  className="h-12 w-full rounded-xl border border-black/10 bg-[var(--bg-surface)] pl-11 pr-28 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] transition-colors duration-200 focus:border-[var(--accent-gold)] focus:ring-2 focus:ring-[var(--accent-gold)]/25 focus:outline-none dark:border-white/10 sm:h-14"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("");
                      setResults({ watches: [], brands: [] });
                    }}
                    className="absolute right-24 rounded-full p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-1.5 h-9 rounded-xl bg-[var(--accent-gold)] px-4 text-xs font-semibold text-[#121A17] transition-opacity duration-200 hover:opacity-90 sm:h-11 sm:px-5"
                >
                  Search
                </button>
              </form>

              {showDropdown && (
                <div className="absolute left-0 right-0 top-14 z-40 overflow-hidden rounded-2xl border border-black/10 bg-[var(--bg-surface)] shadow-xl dark:border-white/10 sm:top-16">
                  {results.brands.length > 0 && (
                    <div className="border-b border-black/10 px-3 py-2 dark:border-white/10">
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
                        Brands
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {results.brands.slice(0, 5).map((b) => (
                          <Link
                            key={b.slug}
                            href={`/brands/${b.slug}`}
                            prefetch={true}
                            onClick={() => setOpen(false)}
                            className="rounded-full border border-black/10 bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)] dark:border-white/10"
                          >
                            {b.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="max-h-72 overflow-y-auto divide-y divide-black/10 dark:divide-white/10">
                    {loading && results.watches.length === 0 ? (
                      <p className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                        Searching watches…
                      </p>
                    ) : (
                      results.watches.map((w) => (
                        <Link
                          key={w.id}
                          href={`/watches/${w.slug}`}
                          prefetch={true}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs hover:bg-[var(--bg-subtle)]"
                        >
                          <div className="min-w-0">
                            <span className="font-medium text-[var(--text-secondary)]">
                              {w.brand.name} ·{" "}
                            </span>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {w.name}
                            </span>
                            {w.reference_number && (
                              <span className="font-mono ml-2 text-[11px] text-[var(--text-secondary)]">
                                {w.reference_number}
                              </span>
                            )}
                          </div>
                          {w.price_inr !== null && (
                            <span className="font-mono shrink-0 font-semibold text-[var(--text-primary)] tabular-nums">
                              ₹{w.price_inr.toLocaleString("en-IN")}
                            </span>
                          )}
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Block B: Live Calibre Clock Card (Centerpiece on Right Desktop; After Search on Mobile) */}
          <div className="order-2 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center">
            <LiveWorldWatch />
          </div>

          {/* Block C: Single-Line Scrollable Action Pills + Trust Stats Row */}
          <div className="order-3 space-y-4 lg:col-start-1 lg:row-start-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x pb-0.5 lg:flex-wrap lg:overflow-visible">
              <Link
                href="/watches"
                prefetch={true}
                className="snap-start inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--accent-gold)] px-4 text-xs font-semibold text-[#121A17] transition-opacity duration-200 hover:opacity-90"
              >
                <Watch className="h-3.5 w-3.5" strokeWidth={1.5} />
                Watches
              </Link>

              <Link
                href="/compare"
                prefetch={true}
                className="snap-start inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/10 bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-gold)] dark:border-white/10"
              >
                <Scale className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} />
                Compare
              </Link>

              <Link
                href="/brands"
                prefetch={true}
                className="snap-start inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/10 bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-gold)] dark:border-white/10"
              >
                <Compass className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} />
                <span>Brands</span>
                <span className="font-mono text-[11px] tabular-nums">
                  ({totalBrands})
                </span>
              </Link>

              <Link
                href="/pro-fit"
                prefetch={true}
                className="snap-start inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/10 bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-gold)] dark:border-white/10"
              >
                <Ruler className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} />
                Pro Mode
              </Link>

              <Link
                href="/marketplace"
                prefetch={true}
                className="snap-start inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/10 bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-gold)] dark:border-white/10"
              >
                <Store className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} />
                Marketplace
              </Link>
            </div>

            {/* Trust Stats Row */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)] sm:gap-4">
              <span className="inline-flex items-center gap-1.5">
                <strong className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {totalWatches.toLocaleString("en-IN")}
                </strong>
                <span>Watches</span>
              </span>
              <span
                aria-hidden="true"
                className="h-3.5 w-px bg-black/15 dark:bg-white/15"
              />
              <span className="inline-flex items-center gap-1.5">
                <strong className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {totalBrands.toLocaleString("en-IN")}
                </strong>
                <span>Brands</span>
              </span>
              <span
                aria-hidden="true"
                className="h-3.5 w-px bg-black/15 dark:bg-white/15"
              />
              <span>Verified Specs</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
