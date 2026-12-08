"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  Scale,
  Search,
  Trash2,
  User,
  ShieldCheck,
} from "lucide-react";
import { ThemeToggle } from "./ThemeProvider";
import { useCompareTray } from "./CompareTrayContext";
import { Button, ButtonLink, Drawer, Modal, Input } from "@/components/ui";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";

const PRIMARY_LINKS = [
  { href: "/", label: "Home" },
  { href: "/watches", label: "Watches" },
  { href: "/compare", label: "Compare" },
  { href: "/reviews", label: "Reviews" },
  { href: "/deals", label: "Deals" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/brands", label: "Brands" },
  { href: "/pro-fit", label: "Pro Fit" },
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
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [trayOpen, setTrayOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebouncedValue(query, 250);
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
    totalWatches: 3468,
    loading: false,
  });

  React.useEffect(() => {
    if (!searchOpen) return;
    const controller = new AbortController();
    const q = debouncedQuery.trim();
    setSearchResults((prev) => ({ ...prev, loading: true }));

    fetch(
      `/api/watches/search?q=${encodeURIComponent(q)}&limit=8&includeBrands=1`,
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
  }, [searchOpen, debouncedQuery]);

  const matchedWatches = searchResults.watches.slice(0, 6);
  const matchedBrands = query.trim() ? searchResults.brands.slice(0, 8) : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    router.push(
      query.trim()
        ? `/watches?q=${encodeURIComponent(query.trim())}`
        : "/watches"
    );
  };

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] [contain:layout_style]"
        style={{ backgroundColor: "var(--header-bg, var(--bg-primary))" }}
      >
        {/* Top subtle utility strip */}
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-[11px] text-[var(--text-secondary)] sm:px-6 lg:px-8">
            <span className="truncate">
              India&apos;s Watch Specification &amp; Comparison Journal · INR (₹)
            </span>
            <div className="hidden items-center gap-4 sm:flex">
              <Link
                href="/pro-fit"
                prefetch={true}
                className="whitespace-nowrap hover:text-[var(--text-primary)]"
              >
                Pro Fit Guide
              </Link>
              <Link
                href="/awards"
                prefetch={true}
                className="whitespace-nowrap hover:text-[var(--text-primary)]"
              >
                Year-End Awards
              </Link>
            </div>
          </div>
        </div>

        {/* Main navigation bar */}
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link
              href="/"
              prefetch={true}
              className="flex items-center gap-2 focus-visible:outline-none"
            >
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt="WatchoSpec"
                  className="h-8 w-auto max-w-[140px] object-contain"
                />
              ) : (
                <>
                  <span className="font-editorial text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                    WatchoSpec
                  </span>
                  <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-text)] sm:inline">
                    IN
                  </span>
                </>
              )}
            </Link>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {PRIMARY_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  className={`whitespace-nowrap shrink-0 rounded-[5px] px-2 py-2 text-[13px] font-medium transition-opacity duration-150 ease-out xl:px-3 xl:text-sm ${
                    isActive
                      ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right action cluster */}
          <div className="flex shrink-0 items-center gap-1.5 xl:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search watches and brands"
              className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-secondary)] transition-opacity duration-150 ease-out hover:border-[var(--accent-color)] hover:text-[var(--text-primary)] xl:px-3"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden whitespace-nowrap xl:inline">Search watches…</span>
            </button>

            <button
              type="button"
              onClick={() => setTrayOpen(true)}
              aria-label={`Open compare tray (${compareItems.length} watches)`}
              className="relative inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-opacity duration-150 ease-out hover:border-[var(--accent-color)]"
            >
              <Scale className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
              <span className="hidden whitespace-nowrap sm:inline">Compare</span>
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-[3px] bg-[var(--brand-deep)] px-1 text-[10px] font-semibold text-[var(--brand-deep-foreground)] tabular-nums">
                {compareItems.length}
              </span>
            </button>

            <Link
              href="/favorites"
              prefetch={true}
              aria-label="Saved favorites"
              className="hidden h-9 w-9 items-center justify-center rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-opacity duration-150 ease-out hover:border-[var(--accent-color)] sm:inline-flex"
            >
              <Heart className="h-4 w-4" />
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
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                    Owner
                  </ButtonLink>
                )}
                <ButtonLink href="/dashboard" variant="primary" size="sm">
                  <User className="h-3.5 w-3.5" />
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
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              Explore
            </p>
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {[
                { href: "/reviews", label: "Reviews" },
                { href: "/deals", label: "Deals" },
                { href: "/pro-fit", label: "Pro Fit" },
                { href: "/pro-fit#guide", label: "Pro Fit Guide" },
                { href: "/awards", label: "Year-End Awards" },
                { href: "/favorites", label: "Favorites" },
              ].map((link) => {
                const baseHref = link.href.split("#")[0]!;
                const isActive = pathname.startsWith(baseHref);
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    prefetch={true}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-[5px] px-3 py-2.5 text-sm font-medium ${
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
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              Core Sections
            </p>
            <div className="grid grid-cols-2 gap-1.5 px-1">
              {PRIMARY_LINKS.slice(0, 5).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-color)]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/marketplace"
                prefetch={true}
                onClick={() => setMobileOpen(false)}
                className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-color)]"
              >
                Marketplace
              </Link>
              <Link
                href="/brands"
                prefetch={true}
                onClick={() => setMobileOpen(false)}
                className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-color)]"
              >
                Brands
              </Link>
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

      {/* Search Modal */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search WatchoSpec"
        description="Search 480+ A–Z brands and 3,400+ traditional wristwatches."
      >
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try Rolex, Hublot, HMT, Seiko, Tissot PRX…"
              autoFocus
            />
            <Button type="submit" variant="primary">
              Search
            </Button>
          </div>

          {matchedBrands.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Brands
              </p>
              <div className="flex flex-wrap gap-1.5">
                {matchedBrands.map((b) => (
                  <Link
                    key={b.slug}
                    href={`/brands/${b.slug}`}
                    prefetch={true}
                    onClick={() => setSearchOpen(false)}
                    className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium hover:border-[var(--accent-color)]"
                  >
                    {b.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {searchResults.loading
                  ? "Searching watches…"
                  : `Watches (${searchResults.totalWatches})`}
              </p>
            </div>
            {matchedWatches.length === 0 && !searchResults.loading ? (
              <p className="py-4 text-center text-xs text-[var(--text-secondary)]">
                No catalogue watches match &ldquo;{query}&rdquo;.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)] rounded-[5px] border border-[var(--border-hairline)]">
                {matchedWatches.map((w) => (
                  <li key={w.slug}>
                    <Link
                      href={`/watches/${w.slug}`}
                      prefetch={true}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 text-sm hover:bg-[var(--bg-subtle)]"
                    >
                      <span>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {w.brand.name} ·{" "}
                        </span>
                        <span className="font-medium text-[var(--text-primary)]">
                          {w.name}
                        </span>
                      </span>
                      <span className="text-xs capitalize text-[var(--text-secondary)]">
                        {w.movement_type?.replace("_", " ") ?? "Watch"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </form>
      </Modal>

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
              <div className="rounded-[6px] border border-dashed border-[var(--border-hairline)] p-6 text-center text-xs text-[var(--text-secondary)]">
                Your compare tray is empty. Use &ldquo;+ Compare&rdquo; on any
                watch card to add models.
              </div>
            ) : (
              <ul className="space-y-2">
                {compareItems.map((item) => (
                  <li
                    key={item.slug}
                    className="flex items-center justify-between rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-3 py-2.5"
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
                      className="rounded-[4px] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--status-danger)]"
                    >
                      <Trash2 className="h-4 w-4" />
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
