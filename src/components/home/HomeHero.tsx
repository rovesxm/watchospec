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
      aria-label="WatchoSpec Search, Live World-Time Watch & Quick Navigation"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Headline, Live Search & Utility Pills */}
          <div className="space-y-5 text-center lg:col-span-7 lg:text-left">
            <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Compare {totalWatches.toLocaleString("en-IN")} Authentic Watches in India.
            </h1>

            {/* Live Search Bar */}
            <div ref={wrapperRef} className="relative mx-auto max-w-2xl text-left lg:mx-0">
              <form onSubmit={handleSubmit} className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-secondary)]"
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
                  className="h-11 w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] pl-10 pr-24 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("");
                      setResults({ watches: [], brands: [] });
                    }}
                    className="absolute right-20 rounded-full p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-1.5 h-8 rounded-full bg-[var(--brand-deep)] px-4 text-xs font-semibold text-[var(--brand-deep-foreground)] transition-opacity hover:opacity-90"
                >
                  Search
                </button>
              </form>

              {showDropdown && (
                <div className="absolute left-0 right-0 top-12 z-40 overflow-hidden rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-lg">
                  {results.brands.length > 0 && (
                    <div className="border-b border-[var(--border-hairline)] px-3 py-2">
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        Brands
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {results.brands.slice(0, 5).map((b) => (
                          <Link
                            key={b.slug}
                            href={`/brands/${b.slug}`}
                            prefetch={true}
                            onClick={() => setOpen(false)}
                            className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                          >
                            {b.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-hairline)]">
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
                              <span className="ml-2 font-mono text-[11px] text-[var(--text-secondary)]">
                                {w.reference_number}
                              </span>
                            )}
                          </div>
                          {w.price_inr !== null && (
                            <span className="shrink-0 font-semibold text-[var(--text-primary)] tabular-nums">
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

            {/* Minimal Single Row of Utility Pill Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 lg:justify-start">
              <Link
                href="/watches"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-deep)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-deep-foreground)] transition-opacity hover:opacity-90"
              >
                <Watch className="h-3.5 w-3.5" strokeWidth={1.5} />
                Watches
              </Link>

              <Link
                href="/compare"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <Scale className="h-3.5 w-3.5" strokeWidth={1.5} />
                Compare Engine
              </Link>

              <Link
                href="/brands"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] tabular-nums transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <Compass className="h-3.5 w-3.5" strokeWidth={1.5} />
                Brands ({totalBrands})
              </Link>

              <Link
                href="/pro-fit"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <Ruler className="h-3.5 w-3.5" strokeWidth={1.5} />
                Pro Mode
              </Link>

              <Link
                href="/marketplace"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <Store className="h-3.5 w-3.5" strokeWidth={1.5} />
                Marketplace
              </Link>
            </div>
          </div>

          {/* Right Column: Zero-Lag Live World-Time Watch */}
          <div className="lg:col-span-5">
            <LiveWorldWatch />
          </div>
        </div>
      </div>
    </section>
  );
}
