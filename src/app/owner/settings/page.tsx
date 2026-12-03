import { getSiteSettings } from "@/lib/data/site-settings";
import { SiteSettingsForm } from "@/components/owner/SiteSettingsForm";

export default async function OwnerSettingsPage() {
  const { settings } = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
          Site Settings
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Manage footer contact Gmail, social links, and manual festival banner.
        </p>
      </div>
      <SiteSettingsForm initial={settings} />
    </div>
  );
}
