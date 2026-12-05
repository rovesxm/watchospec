import { Alert } from "@/components/ui";
import { getSiteSettings } from "@/lib/data/site-settings";
import { SiteSettingsForm } from "@/components/owner/SiteSettingsForm";

export const dynamic = "force-dynamic";

export default async function OwnerSettingsPage() {
  const { settings, source } = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
          Visual Theme, Media &amp; Typography Studio
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Customize backgrounds, granular text colors, curated Google Fonts,
          campaign presets, and upload device photos permanently across restarts
          and Vercel deployments.
        </p>
      </div>
      {source === "fallback" && (
        <Alert variant="warning" title="Showing local fallback defaults">
          Live settings could not be read from Supabase <code>site_settings</code>{" "}
          yet (ensure <code>0001_phase1.sql</code> table grants and policies are
          applied). Saving below writes directly to Supabase.
        </Alert>
      )}
      <SiteSettingsForm initial={settings} />
    </div>
  );
}
