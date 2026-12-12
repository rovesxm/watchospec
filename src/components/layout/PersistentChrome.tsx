"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Navbar, type NavbarUser } from "@/components/layout/Navbar";
import { StoreTagsProvider } from "@/components/layout/StoreTagsContext";
import { getEnvAmazonTag, getEnvFlipkartTag } from "@/lib/store-links";
import type { SiteSettings } from "@/types/database";

export function PersistentChrome({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const isOwnerRoute = pathname === "/owner" || pathname.startsWith("/owner/");
  const [user, setUser] = React.useState<NavbarUser | null>(null);
  const fetchedOnceRef = React.useRef(false);
  const prevPathRef = React.useRef(pathname);

  React.useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = pathname;
    const authRelated =
      !fetchedOnceRef.current ||
      prev.startsWith("/login") ||
      prev.startsWith("/register") ||
      prev.startsWith("/dashboard") ||
      prev.startsWith("/owner") ||
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/owner");

    if (!authRelated) return;
    fetchedOnceRef.current = true;

    let active = true;
    fetch("/api/auth/session", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && "user" in data) {
          setUser((data.user as NavbarUser | null) ?? null);
        }
      })
      .catch(() => {
        // non-fatal
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  if (isOwnerRoute) {
    return <>{children}</>;
  }

  return (
    <StoreTagsProvider
      amazonTag={getEnvAmazonTag()}
      flipkartId={getEnvFlipkartTag()}
    >
      <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
        <Navbar
          user={user}
          logoUrl={settings.theme_studio?.logo_url || null}
        />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
        <MobileBottomNav />
      </div>
    </StoreTagsProvider>
  );
}
