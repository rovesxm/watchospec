import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Breadcrumb, Card } from "@/components/ui";
import { getSiteSettings } from "@/lib/data/site-settings";

export const metadata: Metadata = {
  title: "Contact WatchoSpec",
  description: "Contact the WatchoSpec editorial and operations team.",
};

export default async function ContactPage() {
  const { settings } = await getSiteSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <div className="space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <p className="editorial-kicker">Get in Touch</p>
        <h1 className="font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Contact WatchoSpec
        </h1>
      </div>

      <Card variant="surface" className="p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-[var(--accent-text)]">
          <Mail className="h-4 w-4" />
          <span className="text-xs font-semibold uppercase tracking-[0.14em]">
            Direct Owner Email
          </span>
        </div>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          For catalogue corrections, brand press kits, affiliate inquiries, or
          marketplace moderation concerns, reach us directly at:
        </p>
        <a
          href={`mailto:${settings.contact_gmail}`}
          className="inline-block font-editorial text-xl text-[var(--text-primary)] underline decoration-[var(--accent-color)] underline-offset-4"
        >
          {settings.contact_gmail}
        </a>
      </Card>
    </div>
  );
}
