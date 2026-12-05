import Link from "next/link";
import { Badge, ButtonLink, Card, DataTable } from "@/components/ui";
import { getMarketplaceListings } from "@/lib/data/marketplace";
import { getIntegrationStatus } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function OwnerOverviewPage() {
  const integrations = getIntegrationStatus();
  const supabase = await createServerSupabaseClient();
  const { listings: marketplaceListings } = await getMarketplaceListings({
    includeAllModeration: true,
  });

  let totalUsers = 0;
  let totalWatches = 0;
  let totalBrands = 0;
  let totalComparisons = 0;
  let totalAffiliateClicks = 0;
  let totalDailyVotes = 0;

  if (supabase) {
    const [usersRes, watchesRes, brandsRes, cmpRes, affRes, votesRes] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("watches").select("id", { count: "exact", head: true }),
      supabase.from("brands").select("id", { count: "exact", head: true }),
      supabase.from("saved_comparisons").select("id", { count: "exact", head: true }),
      supabase.from("affiliate_products").select("click_count"),
      supabase.from("daily_watch_votes").select("id", { count: "exact", head: true }),
    ]);
    totalUsers = usersRes.count ?? 0;
    totalWatches = watchesRes.count ?? 0;
    totalBrands = brandsRes.count ?? 0;
    totalComparisons = cmpRes.count ?? 0;
    totalAffiliateClicks = (affRes.data ?? []).reduce(
      (sum: number, r: { click_count: number | null }) =>
        sum + (r.click_count ?? 0),
      0
    );
    totalDailyVotes = votesRes.count ?? 0;
  }

  const businessMetrics = [
    { label: "Total Users", value: totalUsers, phase: "Live (Phase 1)" },
    { label: "Total Watches", value: totalWatches, phase: "Live (Phase 2)" },
    { label: "Total Brands", value: totalBrands, phase: "Live (Phase 2)" },
    { label: "Saved Comparisons", value: totalComparisons, phase: "Live (Phase 3)" },
    { label: "Affiliate Clicks", value: totalAffiliateClicks, phase: "Live (Phase 4)" },
    { label: "Daily Votes", value: totalDailyVotes, phase: "Live (Phase 5)" },
    { label: "Marketplace Listings", value: marketplaceListings.length, phase: "Live (Phase 5)" },
    { label: "Boost Revenue (₹)", value: "₹0", phase: "Activates Phase 8" },
  ];

  const integrationItems: {
    name: string;
    active: boolean;
    activeLabel: string;
    inactiveLabel: string;
    inactiveVariant: "warning" | "default";
    requiredConfig: string;
  }[] = [
    {
      name: "Supabase Auth & Postgres",
      active: integrations.supabase,
      activeLabel: "Connected",
      inactiveLabel: "Not configured",
      inactiveVariant: "warning",
      requiredConfig:
        "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or ANON_KEY)",
    },
    {
      name: "Supabase Service Role",
      active: integrations.serviceRole,
      activeLabel: "Configured",
      inactiveLabel: "Not configured",
      inactiveVariant: "warning",
      requiredConfig: "SUPABASE_SERVICE_ROLE_KEY (server-only)",
    },
    {
      name: "Gemini Live Compare AI",
      active: integrations.gemini,
      activeLabel: "Configured",
      inactiveLabel: "Not configured",
      inactiveVariant: "warning",
      requiredConfig: "GEMINI_API_KEY (server-only)",
    },
    {
      name: "Owner Media Passcode",
      active: integrations.ownerPasscode,
      activeLabel: "Configured",
      inactiveLabel: "Optional (Session active)",
      inactiveVariant: "default",
      requiredConfig: "OWNER_PASSCODE (server-only)",
    },
    {
      name: "Google OAuth Login",
      active: integrations.googleAuth,
      activeLabel: "Enabled",
      inactiveLabel: "Not configured",
      inactiveVariant: "default",
      requiredConfig: "NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true",
    },
    {
      name: "Razorpay (Boosts)",
      active: integrations.razorpay,
      activeLabel: "Configured",
      inactiveLabel: "Not configured",
      inactiveVariant: "default",
      requiredConfig: "Phase 8 — Test keys first",
    },
    {
      name: "Traffic Analytics (GA4 / Vercel)",
      active: integrations.analytics,
      activeLabel: "Configured",
      inactiveLabel: "Not configured",
      inactiveVariant: "default",
      requiredConfig: "Phase 9 — External analytics only",
    },
  ];

  const integrationRows = integrationItems.map((item) => [
    item.name,
    <Badge
      key={`${item.name}-status`}
      variant={item.active ? "success" : item.inactiveVariant}
    >
      {item.active ? item.activeLabel : item.inactiveLabel}
    </Badge>,
    item.requiredConfig,
  ]);

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
            Owner Overview
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Core business counts &amp; integration readiness. Website traffic is
            delegated to Vercel Analytics / Google Analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/owner/watches" variant="primary" size="sm">
            Manage Watches &amp; CSV
          </ButtonLink>
          <ButtonLink href="/owner/settings" variant="secondary" size="sm">
            Theme &amp; Media Studio
          </ButtonLink>
        </div>
      </div>

      <Card variant="surface" className="flex flex-col gap-4 border-[var(--accent-color)]/45 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="brass">Design Studio</Badge>
            <h2 className="font-editorial text-lg text-[var(--text-primary)]">
              Visual Theme, Media &amp; Typography Studio
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Upload custom Hero Banners, Wallpapers, and Logos directly from Windows File Explorer,
            pick granular hex colors &amp; contrast swatches, switch between 9 curated Google Fonts,
            and preview festival presets live before publishing forever.
          </p>
        </div>
        <ButtonLink href="/owner/settings" variant="primary" size="sm" className="shrink-0">
          Open Visual Studio →
        </ButtonLink>
      </Card>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {businessMetrics.map((metric) => (
          <Card key={metric.label} variant="stat" className="space-y-1">
            <p className="text-xs text-[var(--text-secondary)]">
              {metric.label}
            </p>
            <p className="font-editorial text-2xl text-[var(--text-primary)] tabular-nums">
              {metric.value}
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {metric.phase}
            </p>
          </Card>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="font-editorial text-xl text-[var(--text-primary)]">
          Integration Status
        </h2>
        <DataTable
          headers={["Integration", "Status", "Required Configuration"]}
          rows={integrationRows}
        />
      </div>

      <Card variant="subtle" className="p-5 space-y-2 text-xs text-[var(--text-secondary)]">
        <p className="font-semibold text-[var(--text-primary)]">
          Owner Panel Roadmap
        </p>
        <p>
          Manage{" "}
          <Link
            href="/owner/watches"
            className="text-[var(--accent-text)] underline underline-offset-4"
          >
            Watches &amp; CSV
          </Link>{" "}
          and{" "}
          <Link
            href="/owner/brands"
            className="text-[var(--accent-text)] underline underline-offset-4"
          >
            Brands
          </Link>{" "}
          (Phase 2). Affiliate links activate in Phase 4, Reviews/Awards/Voting
          in Phase 5, Marketplace moderation in Phase 7, and Boosts in Phase 8.
        </p>
      </Card>
    </div>
  );
}
