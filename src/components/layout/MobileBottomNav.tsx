"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, Scale, Store, Watch } from "lucide-react";
import { useCompareTray } from "@/components/layout/CompareTrayContext";

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/watches", label: "Watches", icon: Watch },
  { href: "/compare", label: "Compare", icon: Scale },
  { href: "/marketplace", label: "Marketplace", icon: Store },
  { href: "/brands", label: "Brands", icon: Compass },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname() ?? "/";
  const { items: compareItems } = useCompareTray();

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-hairline)] bg-[var(--bg-primary)]/90 backdrop-blur-md pb-[env(safe-area-inset-bottom)] lg:hidden [contain:layout_style]"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              prefetch={true}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium tracking-tight transition-colors duration-150 ${
                isActive
                  ? "text-[var(--accent-gold)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-[var(--accent-gold)]"
                />
              )}
              <span className="relative inline-flex items-center justify-center">
                <Icon className="h-4 w-4" strokeWidth={1.5} />
                {tab.href === "/compare" && compareItems.length > 0 && (
                  <span className="font-mono absolute -right-2.5 -top-1 inline-flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[var(--brand-deep)] px-1 text-[9px] font-bold text-[var(--brand-deep-foreground)] tabular-nums">
                    {compareItems.length}
                  </span>
                )}
              </span>
              <span className="truncate">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
