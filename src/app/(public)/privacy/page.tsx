import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Breadcrumb, Card } from "@/components/ui";
import { getSiteSettings } from "@/lib/data/site-settings";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Privacy Policy | WatchoSpec India",
  description:
    "WatchoSpec India Privacy Policy covering Supabase user accounts, essential cookies, Vercel analytics, and outbound store links to Amazon India, Flipkart, and watchmakers.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "WatchoSpec",
    url: "/privacy",
    title: "Privacy Policy — WatchoSpec India",
    description:
      "How WatchoSpec handles user accounts, essential cookies, aggregate performance analytics, and outbound store links.",
  },
};

const POLICY_SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "WatchoSpec can be browsed freely without an account. If you choose to create an account or sign in, we collect only the details required to operate your profile—such as your email address, optional display name, authentication metadata, saved favorite timepieces, side-by-side comparison sets, community reviews, and marketplace inquiries or listings you explicitly submit.",
  },
  {
    title: "2. Supabase User Accounts & Security",
    body: "User authentication and account storage are powered by Supabase. Passwords and session tokens are handled through Supabase Auth using secure HTTP-only cookies and Row-Level Security (RLS) so account records remain isolated to their owner. Signed-in users may export their saved account data in JSON format or permanently delete their account and associated records at any time from their Dashboard.",
  },
  {
    title: "3. Cookies & Local Browser Storage",
    body: "WatchoSpec uses strictly necessary HTTP-only session cookies via Supabase SSR to keep signed-in users authenticated across requests. We also use local browser storage (localStorage) solely to remember lightweight interface preferences such as Light/Dark theme selection and items added to your Compare Tray.",
  },
  {
    title: "4. Analytics & Performance Monitoring",
    body: "To measure overall site reliability, page load speed, and Core Web Vitals, WatchoSpec uses Vercel Analytics and Vercel Speed Insights (and Google Analytics only when explicitly configured). These tools help us understand aggregate page performance and diagnose technical issues without selling personal user profiles.",
  },
  {
    title: "5. Outbound Store Links & Partner Disclosures",
    body: "Watch detail and comparison pages provide outbound links to external Indian retailers and official watchmaker websites—including Amazon India, Flipkart, Ethos, and brand boutiques—so visitors can check live pricing and stock. When you click an outbound retailer link, you leave WatchoSpec and are subject to that retailer's privacy policy and cookies, which may include referral query parameters (such as ?tag= or ?affid=) to attribute qualifying visits. As an Amazon Associate, WatchoSpec earns from qualifying purchases.",
  },
  {
    title: "6. Policy Updates & Contact",
    body: "We may update this Privacy Policy periodically as platform features evolve. Questions regarding your data, export requests, or privacy practices can be sent directly to our editorial team.",
  },
];

export default async function PrivacyPolicyPage() {
  const { settings } = await getSiteSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      />

      <div className="border-b border-[var(--border-hairline)] pb-5 space-y-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-gold)]">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
          Trust &amp; Transparency
        </div>
        <h1 className="font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Effective Date: December 2026 · Applies to WatchoSpec India
          (watchospec.vercel.app)
        </p>
      </div>

      <Card variant="surface" className="divide-y divide-[var(--border-hairline)]">
        {POLICY_SECTIONS.map((section) => (
          <section key={section.title} className="p-6 space-y-2">
            <h2 className="font-editorial text-lg text-[var(--text-primary)]">
              {section.title}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {section.body}
            </p>
          </section>
        ))}

        <section className="p-6 space-y-2 bg-[var(--bg-subtle)]/40">
          <h2 className="font-editorial text-lg text-[var(--text-primary)]">
            Contact WatchoSpec Privacy Team
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            For privacy or data inquiries, email{" "}
            <a
              href={`mailto:${settings.contact_gmail}`}
              className="font-medium text-[var(--text-primary)] underline underline-offset-4"
            >
              {settings.contact_gmail}
            </a>{" "}
            or visit our{" "}
            <Link
              href="/contact"
              className="font-medium text-[var(--text-primary)] underline underline-offset-4"
            >
              Contact page
            </Link>
            .
          </p>
        </section>
      </Card>
    </div>
  );
}
