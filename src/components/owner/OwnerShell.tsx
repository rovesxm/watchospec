"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BadgeIndianRupee,
  Compass,
  ExternalLink,
  LayoutDashboard,
  Link2,
  Menu,
  Scale,
  Settings,
  ShieldCheck,
  Store,
  Watch,
} from "lucide-react";
import { Badge, Drawer } from "@/components/ui";
import { ThemeToggle } from "@/components/layout/ThemeProvider";

const OWNER_NAV = [
  { href: "/owner", label: "Overview", icon: LayoutDashboard, phase: "P1" },
  { href: "/owner/watches", label: "Watches & CSV", icon: Watch, phase: "P2" },
  { href: "/owner/brands", label: "Brands", icon: Compass, phase: "P2" },
  { href: "/owner/compare", label: "Compare & SpecoScore", icon: Scale, phase: "P3" },
  { href: "/owner/affiliates", label: "Affiliates & Deals", icon: Link2, phase: "P4" },
  { href: "/owner/settings", label: "Theme & Media Studio", icon: Settings, phase: "Studio" },
  { href: "/owner/editorial", label: "Editorial & Awards", icon: Award, phase: "P5" },
  { href: "/owner/marketplace", label: "Marketplace Mod", icon: Store, phase: "P5" },
  { href: "/owner#boosts", label: "Boosts & Razorpay", icon: BadgeIndianRupee, phase: "P8" },
] as const;

export function OwnerShell({
  ownerEmail,
  children,
}: {
  ownerEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const navList = (
    <nav aria-label="Owner Admin Navigation" className="space-y-1">
      {OWNER_NAV.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/owner"
            ? pathname === "/owner"
            : pathname.startsWith(item.href.split("#")[0]!) &&
              !item.href.includes("#");

        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={() => setMobileNavOpen(false)}
            className={`flex items-center justify-between rounded-[5px] px-3 py-2 text-xs font-medium transition-colors ${
              active
                ? "bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="h-4 w-4" />
              {item.label}
            </span>
            <span
              className={`text-[10px] ${
                active ? "opacity-80" : "text-[var(--text-secondary)]"
              }`}
            >
              {item.phase}
            </span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:flex">
        <div className="space-y-6">
          <div className="border-b border-[var(--border-hairline)] pb-4">
            <div className="flex items-center justify-between">
              <span className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                WatchoSpec
              </span>
              <Badge variant="deep">Owner</Badge>
            </div>
            <p className="mt-1 truncate text-[11px] text-[var(--text-secondary)]">
              Private Control Panel
            </p>
          </div>
          {navList}
        </div>

        <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4 text-xs">
          <div className="flex items-center gap-2 text-[var(--status-success)]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span className="truncate font-medium">{ownerEmail}</span>
          </div>
          <Link
            href="/"
            prefetch={true}
            className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ExternalLink className="h-3.5 w-3.5" /> View Public Site
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open owner sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-hairline)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              Owner Admin Console
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              prefetch={true}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hidden sm:inline"
            >
              Public Site
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      <Drawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        title="Owner Panel"
        side="left"
      >
        {navList}
      </Drawer>
    </div>
  );
}
