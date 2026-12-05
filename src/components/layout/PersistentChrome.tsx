"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Navbar, type NavbarUser } from "@/components/layout/Navbar";
import { StoreTagsProvider } from "@/components/layout/StoreTagsContext";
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

  React.useEffect(() => {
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
      amazonTag={settings.amazon_affiliate_tag}
      flipkartId={settings.flipkart_affiliate_tag}
    >
      <div className="flex min-h-screen flex-col">
        <Navbar
          user={user}
          logoUrl={settings.theme_studio?.logo_url || null}
        />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
      </div>
    </StoreTagsProvider>
  );
}
