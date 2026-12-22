"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Heart,
  Menu,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import { ThemeToggle } from "./ThemeProvider";
import { useCompareTray } from "./CompareTrayContext";
import { Button, ButtonLink, Drawer } from "@/components/ui";
import { WatchoSpecLogo } from "@/components/WatchoSpecLogo";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";

const MAIN_LINKS = [
  { href: "/", label: "Home" },
  { href: "/watches", label: "Watches" },
  { href: "/compare", label: "Compare" },
  { href: "/reviews", label: "Reviews" },
  { href: "/marketplace", label: "Marketplace" },
] as const;

const MORE_LINKS = [
  { href: "/guides", label: "Buying Guides", desc: "Verified INR picks & model deep-dives" },
  { href: "/deals", label: "Deals", desc: "Owner-curated Indian store offers" },
  { href: "/brands", label: "Brands", desc: "484+ A–Z heritage watchmakers" },
] as const;

export interface NavbarUser {
  email: string;
  fullName: string | null;
  role: "owner" | "user";
}

export function Navbar({
  user,
  logoUrl = null,
}: {
  user: NavbarUser | null;
  logoUrl?: string | null;
}) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const { items: compareItems, removeItem, clearItems } = useCompareTray();

  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [searchExpanded, setSearchExpanded] = React.useState(false);
  const [trayOpen, setTrayOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebouncedValue(query, 250);

  const moreRef = React.useRef<HTMLDivElement>(null);
  const searchWrapRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const [searchResults, setSearchResults] = React.useState<{
    watches: Array<{
      slug: string;
      name: string;
      movement_type?: string | null;
      brand: { name: string };
    }>;
    brands: Array<{ slug: string; name: string }>;
    totalWatches: number;
    loading: boolean;
  }>({
    watches: [],
    brands: [],
    totalWatches: 10180,
    loading: false,
  });

  React.useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node)
      ) {
        setSearchExpanded(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        setSearchExpanded(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  React.useEffect(() => {
    if (searchExpanded) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchExpanded]);

  React.useEffect(() => {
    if (!searchExpanded) return;
    const q = debouncedQuery.trim();
    if (!q) {
      setSearchResults((prev) => ({
        ...prev,
        watches: [],
        brands: [],
        loading: false,
      }));
      return;
    }

    const controller = new AbortController();
    setSearchResults((prev) => ({ ...prev, loading: true }));

    fetch(
      `/api/watches/search?q=${encodeURIComponent(q)}&limit=6&includeBrands=1`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setSearchResults((prev) => ({
          watches: Array.isArray(data.watches) ? data.watches : [],
          brands: Array.isArray(data.brands) ? data.brands : [],
          totalWatches:
            typeof data.total === "number" ? data.total : prev.totalWatches,
          loading: false,
        }));
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === "AbortError") return;
        setSearchResults((prev) => ({ ...prev, loading: false }));
      });

    return () => controller.abort();
  }, [searchExpanded, debouncedQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    setSearchExpanded(false);
    router.push(clean ? `/watches?q=${encodeURIComponent(clean)}` : "/watches");
  };

  const isMoreActive = MORE_LINKS.some((l) => pathname.startsWith(l.href));
  const showQuickDropdown =
    searchExpanded &&
    query.trim().length > 0 &&
    (searchResults.loading ||
      searchResults.watches.length > 0 ||
      searchResults.brands.length > 0);

  return (
    <>
      <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]/85 backdrop-blur-md [contain:layout_style]">
        {/* Subtle top announcement strip (hidden on mobile) */}
        <div className="hidden md:block border-b border-black/10 dark:border-white/10 bg-[var(--bg-subtle)]/70">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-[11px] text-[var(--text-secondary)] sm:px-6 lg:px-8">
            <span className="truncate">
              India&apos;s Watch Specification &amp; Comparison Journal · INR (₹)
            </span>
            <Link
              href="/awards"
              prefetch={true}
              className="hidden whitespace-nowrap text-[var(--accent-gold)] font-medium transition-opacity hover:opacity-80 sm:inline"
            >
              Year-End Awards →
            </Link>
          </div>
        </div>

        {/* Main navigation bar */}
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-1.5 px-3 sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-gold)] lg:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <Link
              href="/"
              prefetch={true}
              aria-label="WatchoSpec Home"
              className={`flex shrink-0 items-center focus-visible:outline-none ${
                searchExpanded ? "hidden sm:flex" : ""
              }`}
            >
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt="WatchoSpec"
                  className="h-7 w-auto max-w-[120px] object-contain sm:h-8 sm:max-w-[140px]"
                />
              ) : (
                <WatchoSpecLogo variant="full" size={34} responsiveMobile />
              )}
            </Link>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex xl:gap-2"
          >
            {MAIN_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  className={`relative whitespace-nowrap shrink-0 px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 ease-out xl:px-3 xl:text-sm ${
                    isActive
                      ? "text-[var(--text-primary)] after:absolute after:inset-x-2.5 after:-bottom-[1px] after:h-[2px] after:rounded-full after:bg-[var(--accent-gold)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--accent-gold)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Highlighted Standout Pro Mode Pill in Main Navbar */}
            <Link
              href="/pro-fit"
              prefetch={true}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                pathname.startsWith("/pro-fit")
                  ? "border-[#B08D4F] bg-[#B08D4F]/20 text-[var(--text-primary)] dark:border-[#D4B27A] dark:bg-[#D4B27A]/22"
                  : "border-[#B08D4F]/75 bg-[#B08D4F]/12 text-[var(--text-primary)] hover:border-[#B08D4F] hover:bg-[#B08D4F]/20 dark:border-[#D4B27A]/70 dark:bg-[#D4B27A]/14 dark:hover:border-[#D4B27A] dark:hover:bg-[#D4B27A]/22"
              }`}
            >
              <Sparkles
                className="h-3.5 w-3.5 text-[#B08D4F] dark:text-[#D4B27A]"
                strokeWidth={1.5}
              />
              <span>Pro Mode</span>
            </Link>

            {/* Clean More Dropdown (Deals, Brands) */}
            <div ref={moreRef} className="relative">
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`relative inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 xl:px-3 xl:text-sm ${
                  isMoreActive
                    ? "text-[var(--text-primary)] after:absolute after:inset-x-2.5 after:-bottom-[1px] after:h-[2px] after:rounded-full after:bg-[var(--accent-gold)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--accent-gold)]"
                }`}
              >
                More
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    moreOpen ? "rotate-180" : ""
                  }`}
                  strokeWidth={1.5}
                />
              </button>

              {moreOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-11 z-50 w-64 overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 shadow-lg"
                >
                  {MORE_LINKS.map((item) => {
                    const active = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        prefetch={true}
                        onClick={() => setMoreOpen(false)}
                        className={`block rounded-[8px] px-3 py-2 transition-colors duration-150 ${
                          active
                            ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                            : "hover:bg-[var(--bg-subtle)]/70"
                        }`}
                      >
                        <p className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
                          <span>{item.label}</span>
                          {active && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-gold)]" />
                          )}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                          {item.desc}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Right action cluster */}
          <div className="flex shrink-0 items-center gap-1.5 xl:gap-2">
            {/* Collapsible Search Icon that expands smoothly on click */}
            <div ref={searchWrapRef} className="relative flex items-center">
              {!searchExpanded ? (
                <button
                  type="button"
                  onClick={() => setSearchExpanded(true)}
                  aria-label="Search watches and brands"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors duration-150 hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold)]"
                >
                  <Search className="h-4 w-4" strokeWidth={1.5} />
                </button>
              ) : (
                <form
                  onSubmit={handleSearchSubmit}
                  className="relative flex items-center"
                >
                  <Search
                    className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--accent-gold)]"
                    strokeWidth={1.5}
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search watches…"
                    aria-label="Search watches and brands"
                    className="h-9 w-40 rounded-full border border-[var(--accent-gold)] bg-[var(--bg-surface)] pl-8 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] transition-[width] duration-200 focus:outline-none sm:w-60"
                  />
                  <button
                    type="button"
                    aria-label="Collapse search"
                    onClick={() => {
                      setSearchExpanded(false);
                      setQuery("");
                    }}
                    className="absolute right-2 rounded-full p-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </form>
              )}

              {showQuickDropdown && (
                <div className="absolute right-0 top-11 z-50 w-64 overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xl sm:w-80">
                  {searchResults.brands.length > 0 && (
                    <div className="border-b border-[var(--border-hairline)] px-3 py-2">
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
                        Brands
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {searchResults.brands.slice(0, 4).map((b) => (
                          <Link
                            key={b.slug}
                            href={`/brands/${b.slug}`}
                            prefetch={true}
                            onClick={() => setSearchExpanded(false)}
                            className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                          >
                            {b.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="max-h-64 overflow-y-auto divide-y divide-[var(--border-hairline)]">
                    {searchResults.loading &&
                    searchResults.watches.length === 0 ? (
                      <p className="px-3 py-2.5 text-xs text-[var(--text-secondary)]">
                        Searching…
                      </p>
                    ) : (
                      searchResults.watches.map((w) => (
                        <Link
                          key={w.slug}
                          href={`/watches/${w.slug}`}
                          prefetch={true}
                          onClick={() => setSearchExpanded(false)}
                          className="flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-subtle)]"
                        >
                          <span className="truncate">
                            <span className="text-[var(--text-secondary)]">
                              {w.brand.name} ·{" "}
                            </span>
                            <span className="font-medium text-[var(--text-primary)]">
                              {w.name}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-[10px] capitalize text-[var(--text-secondary)]">
                            {w.movement_type?.replace("_", " ") ?? "Watch"}
                          </span>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setTrayOpen(true)}
              aria-label={`Open compare tray (${compareItems.length} watches)`}
              className="relative inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 ease-out hover:border-[var(--accent-gold)] sm:gap-1.5 sm:px-2.5"
            >
              <Scale className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" strokeWidth={1.5} />
              <span className="hidden whitespace-nowrap sm:inline">Compare</span>
              <span className="font-mono inline-flex h-4 min-w-[16px] items-center justify-center rounded-[4px] bg-[var(--brand-deep)] px-1 text-[10px] font-semibold text-[var(--brand-deep-foreground)] tabular-nums">
                {compareItems.length}
              </span>
            </button>

            <Link
              href="/favorites"
              prefetch={true}
              aria-label="Saved favorites"
              className="hidden h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors duration-150 ease-out hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold)] sm:inline-flex"
            >
              <Heart className="h-4 w-4" strokeWidth={1.5} />
            </Link>

            <ThemeToggle />

            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                {user.role === "owner" && (
                  <ButtonLink
                    href="/owner"
                    variant="secondary"
                    size="sm"
                    className="gap-1"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} />
                    Owner
                  </ButtonLink>
                )}
                <ButtonLink href="/dashboard" variant="primary" size="sm">
                  <User className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Account
                </ButtonLink>
              </div>
            ) : (
              <div className="hidden sm:inline-flex">
                <ButtonLink href="/login" variant="primary" size="sm">
                  Sign in
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title="WatchoSpec Menu"
        side="left"
      >
        <div className="flex flex-col gap-5">
          <div className="space-y-1.5">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Explore
            </p>
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {[
                { href: "/reviews", label: "Reviews" },
                { href: "/deals", label: "Deals" },
                { href: "/pro-fit", label: "Pro Fit Guide" },
                { href: "/awards", label: "Year-End Awards" },
                { href: "/favorites", label: "Favorites" },
              ].map((link) => {
                const isActive = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    prefetch={true}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-[8px] px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-1.5 border-t border-[var(--border-hairline)] pt-4">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Core Sections
            </p>
            <div className="grid grid-cols-2 gap-1.5 px-1">
              {[...MAIN_LINKS, { href: "/brands", label: "Brands" }].map(
                (link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    prefetch={true}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                  >
                    {link.label}
                  </Link>
                )
              )}
            </div>
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-4 space-y-2">
            {user ? (
              <>
                <ButtonLink
                  href="/dashboard"
                  variant="primary"
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  My Dashboard
                </ButtonLink>
                {user.role === "owner" && (
                  <ButtonLink
                    href="/owner"
                    variant="secondary"
                    className="w-full"
                    onClick={() => setMobileOpen(false)}
                  >
                    Owner Panel
                  </ButtonLink>
                )}
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <ButtonLink
                  href="/login"
                  variant="primary"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign in
                </ButtonLink>
                <ButtonLink
                  href="/register"
                  variant="secondary"
                  onClick={() => setMobileOpen(false)}
                >
                  Register
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      </Drawer>

      {/* Compare Tray Drawer */}
      <Drawer
        open={trayOpen}
        onClose={() => setTrayOpen(false)}
        title={`Compare Tray (${compareItems.length}/4)`}
        side="right"
      >
        <div className="flex h-full flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Select 2 to 4 traditional wristwatches to compare specifications
              side by side in one clean view.
            </p>
            {compareItems.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[var(--border-hairline)] p-6 text-center text-xs text-[var(--text-secondary)]">
                Your compare tray is empty. Use &ldquo;+ Compare&rdquo; on any
                watch card to add models.
              </div>
            ) : (
              <ul className="space-y-2">
                {compareItems.map((item) => (
                  <li
                    key={item.slug}
                    className="flex items-center justify-between rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-3 py-2.5"
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        {item.brand}
                      </p>
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {item.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.slug)}
                      aria-label={`Remove ${item.name} from compare`}
                      className="rounded-[6px] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--status-danger)]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
            <ButtonLink
              href={
                compareItems.length >= 2
                  ? `/compare?watches=${compareItems.map((i) => i.slug).join(",")}`
                  : "/compare"
              }
              variant="primary"
              className="w-full"
              onClick={() => setTrayOpen(false)}
            >
              Open Compare Engine
            </ButtonLink>
            {compareItems.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={clearItems}
              >
                Clear tray
              </Button>
            )}
          </div>
        </div>
      </Drawer>
    </>
  );
}
