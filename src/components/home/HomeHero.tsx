"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Ruler, Scale, Search, Store, Watch, X } from "lucide-react";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import { formatINR } from "@/lib/domain/format";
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

export interface HeroFeaturedWatch {
  slug: string;
  brandName: string;
  name: string;
  priceInr: number | null;
  imageUrl: string;
}

export function HomeHero({
  totalWatches,
  totalBrands,
  featuredWatches = [],
}: {
  totalWatches: number;
  totalBrands: number;
  featuredWatches?: HeroFeaturedWatch[];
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
      aria-label="WatchoSpec Search, Featured Watches, Live World-Time Watch & Quick Navigation"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Headline, Search, 3 Featured Watches, Chips & Trust Stats */}
          <div className="space-y-6 text-center lg:col-span-7 lg:text-left">
            <h1 className="font-editorial text-3xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-4xl lg:text-[46px] lg:leading-[1.1]">
              Compare{" "}
              <span className="font-mono font-semibold text-[var(--accent-gold)] tabular-nums">
                {totalWatches.toLocaleString("en-IN")}
              </span>{" "}
              Authentic Watches in India.
            </h1>

            {/* Live Search Bar */}
            <div ref={wrapperRef} className="relative mx-auto max-w-2xl text-left lg:mx-0">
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
                  className="h-12 w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-11 pr-28 text-sm text-[var(--text-primary)] shadow-xs placeholder:text-[var(--text-secondary)] transition-colors focus:border-[var(--accent-gold)] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("");
                      setResults({ watches: [], brands: [] });
                    }}
                    className="absolute right-24 rounded-full p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-1.5 h-9 rounded-full bg-[var(--brand-deep)] px-5 text-xs font-semibold text-[var(--brand-deep-foreground)] transition-colors hover:bg-[var(--brand-deep-hover)]"
                >
                  Search
                </button>
              </form>

              {showDropdown && (
                <div className="absolute left-0 right-0 top-14 z-40 overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xl">
                  {results.brands.length > 0 && (
                    <div className="border-b border-[var(--border-hairline)] px-3 py-2">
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
                            className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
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

            {/* 3 Featured Watch Cards (verified real product photos above the fold) */}
            {featuredWatches.length > 0 && (
              <div
                aria-label="Featured watches above the fold"
                className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-left"
              >
                {featuredWatches.slice(0, 3).map((item) => (
                  <Link
                    key={item.slug}
                    href={`/watches/${item.slug}`}
                    prefetch={true}
                    className="group flex items-center gap-3 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5 shadow-[0_2px_10px_rgba(31,42,46,0.04)] transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--accent-gold)] hover:shadow-md dark:shadow-[0_4px_16px_rgba(16,24,21,0.3)]"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[8px] bg-[#EFEAE0] dark:bg-[#1E2C27]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={`${item.brandName} ${item.name}`}
                        width={64}
                        height={64}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-contain p-1.5 transition-transform duration-200 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                        {item.brandName}
                      </p>
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                        {item.name}
                      </p>
                      <p className="font-mono text-xs font-semibold text-[var(--accent-gold)] tabular-nums">
                        {item.priceInr !== null
                          ? formatINR(item.priceInr)
                          : "Compare"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Utility Pill Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <Link
                href="/watches"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-deep)] px-4 py-2 text-xs font-semibold text-[var(--brand-deep-foreground)] transition-colors duration-150 hover:bg-[var(--brand-deep-hover)]"
              >
                <Watch className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} />
                Watches
              </Link>

              <Link
                href="/compare"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold)]"
              >
                <Scale className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} />
                Compare Engine
              </Link>

              <Link
                href="/brands"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold)]"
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
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold)]"
              >
                <Ruler className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} />
                Pro Mode
              </Link>

              <Link
                href="/marketplace"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold)]"
              >
                <Store className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} />
                Marketplace
              </Link>
            </div>

            {/* Trust Stats Row */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs text-[var(--text-secondary)] lg:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <strong className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {totalBrands.toLocaleString("en-IN")}
                </strong>
                <span>Brands</span>
              </span>
              <span
                aria-hidden="true"
                className="h-3.5 w-px bg-[var(--border-hairline)]"
              />
              <span className="inline-flex items-center gap-1.5">
                <strong className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {totalWatches.toLocaleString("en-IN")}
                </strong>
                <span>Watches</span>
              </span>
              <span
                aria-hidden="true"
                className="h-3.5 w-px bg-[var(--border-hairline)]"
              />
              <span>Updated daily</span>
            </div>
          </div>

          {/* Right Column: Larger Zero-Lag Live World-Time Watch */}
          <div className="lg:col-span-5">
            <LiveWorldWatch />
          </div>
        </div>
      </div>
    </section>
  );
}
