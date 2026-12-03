import Link from "next/link";
import { Badge, ButtonLink, Card, DataTable } from "@/components/ui";
import { getIntegrationStatus } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function OwnerOverviewPage() {
  const integrations = getIntegrationStatus();
  const supabase = await createServerSupabaseClient();

  let totalUsers = 0;
  if (supabase) {
    const { count } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true });
    totalUsers = count ?? 0;
  }

  const businessMetrics = [
    { label: "Total Users", value: totalUsers, phase: "Live (Phase 1)" },
    { label: "Total Watches", value: 0, phase: "Activates Phase 2" },
    { label: "Saved Comparisons", value: 0, phase: "Activates Phase 3" },
    { label: "Daily Votes", value: 0, phase: "Activates Phase 5" },
    { label: "Marketplace Listings", value: 0, phase: "Activates Phase 7" },
    { label: "Affiliate Clicks", value: 0, phase: "Activates Phase 4" },
    { label: "Boost Purchases", value: 0, phase: "Activates Phase 8" },
    { label: "Boost Revenue (₹)", value: "₹0", phase: "Activates Phase 8" },
  ];

  const integrationRows = [
    [
      "Supabase Auth & Postgres",
      integrations.supabase ? (
        <Badge variant="success">Connected</Badge>
      ) : (
        <Badge variant="warning">Not configured</Badge>
      ),
      "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY",
    ],
    [
      "Supabase Service Role",
      integrations.serviceRole ? (
        <Badge variant="success">Configured</Badge>
      ) : (
        <Badge variant="warning">Not configured</Badge>
      ),
      "SUPABASE_SERVICE_ROLE_KEY (server-only)",
    ],
    [
      "Google OAuth Login",
      integrations.googleAuth ? (
        <Badge variant="success">Enabled</Badge>
      ) : (
        <Badge variant="default">Not configured</Badge>
      ),
      "NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true",
    ],
    [
      "Razorpay (Boosts)",
      integrations.razorpay ? (
        <Badge variant="success">Configured</Badge>
      ) : (
        <Badge variant="default">Not configured</Badge>
      ),
      "Phase 8 — Test keys first",
    ],
    [
      "Traffic Analytics (GA4 / Vercel)",
      integrations.analytics ? (
        <Badge variant="success">Configured</Badge>
      ) : (
        <Badge variant="default">Not configured</Badge>
      ),
      "Phase 9 — External analytics only",
    ],
  ];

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
        <ButtonLink href="/owner/settings" variant="primary" size="sm">
          Edit Site Settings
        </ButtonLink>
      </div>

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
          Upcoming Owner Panel Modules
        </p>
        <p>
          Watch &amp; Brand CRUD + CSV bulk import/export unlock in Phase 2,
          Affiliate links in Phase 4, Reviews/Awards/Voting/Hero slides in Phase
          5, Marketplace moderation in Phase 7, and Boosts in Phase 8.{" "}
          <Link
            href="/owner/settings"
            className="text-[var(--accent-text)] underline underline-offset-4"
          >
            Manage Site Settings now →
          </Link>
        </p>
      </Card>
    </div>
  );
}
