import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Alert, Badge, Breadcrumb, Card } from "@/components/ui";
import { getSiteSettings } from "@/lib/data/site-settings";

interface LegalDoc {
  title: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

const LEGAL_DOCS: Record<string, LegalDoc> = {
  privacy: {
    title: "Privacy Policy",
    summary:
      "Draft policy outlining account data, authentication, and DPDP Act export/deletion controls.",
    sections: [
      {
        heading: "1. Data We Collect",
        body: "WatchoSpec collects only the account details you provide (email address, optional display name, and authentication metadata via Supabase Auth) along with actions you explicitly save (favorites, comparisons, votes, and marketplace listings/inquiries).",
      },
      {
        heading: "2. India DPDP Act Controls (Export & Deletion)",
        body: "Signed-in users can export a machine-readable JSON copy of their stored personal data and permanently delete their account and associated records directly from their Dashboard Account Settings.",
      },
      {
        heading: "3. Traffic Analytics",
        body: "WatchoSpec does not run invasive custom behavioral tracking. Aggregate website traffic measurement uses privacy-respecting Vercel Analytics or Google Analytics only when explicitly configured.",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    summary: "Draft terms governing use of WatchoSpec India.",
    sections: [
      {
        heading: "1. Informational Reference Only",
        body: "Watch specifications, retail prices (in INR), and SpecoScore ratings are editorial and informational references. Always verify current retail pricing, stock, and warranty terms directly with the retailer or authorized brand boutique before purchasing.",
      },
      {
        heading: "2. Accounts & Acceptable Use",
        body: "You are responsible for maintaining the security of your account. Automated scraping, vote manipulation, or submitting fraudulent marketplace listings is prohibited and may result in account suspension.",
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    summary: "Draft cookie and local storage disclosure.",
    sections: [
      {
        heading: "1. Essential Cookies & Local Storage",
        body: "WatchoSpec uses HTTP-only authentication cookies managed by Supabase SSR to keep you signed in securely, and browser localStorage to remember your Light/Dark theme preference and Compare Tray selections.",
      },
    ],
  },
  "affiliate-disclosure": {
    title: "Affiliate Disclosure",
    summary:
      "Draft transparency statement regarding retailer links on WatchoSpec.",
    sections: [
      {
        heading: "1. How Affiliate Links Work",
        body: "Some 'Where to buy' and Deals links on WatchoSpec direct to Amazon India, Flipkart, or authorized brand stores using owner-managed affiliate tags. WatchoSpec may earn a referral commission at no additional cost to you.",
      },
      {
        heading: "2. Editorial Independence",
        body: "WatchoSpec does not sell, stock, or ship watches directly. Green-Bar comparison winners and SpecoScore calculations are governed by published objective rules and weights—never by affiliate commission rates.",
      },
    ],
  },
  "marketplace-rules": {
    title: "Marketplace Rules",
    summary:
      "Draft guidelines and buyer/seller safety rules for the WatchoSpec Marketplace.",
    sections: [
      {
        heading: "1. Authentic Traditional Watches Only",
        body: "Counterfeits, replicas, and 'first-copy' watches are strictly prohibited. WatchoSpec does not claim any marketplace watch is authentic unless explicitly verified; buyers must inspect serial numbers, original invoices, and boxes carefully.",
      },
      {
        heading: "2. Honest Disclosures & Moderation",
        body: "Sellers must accurately declare whether original invoice and box are available and upload clear photos of any defects. All new listings require owner approval before becoming publicly visible.",
      },
      {
        heading: "3. Safe Transactions in India",
        body: "Meet in well-lit public places or authorized watch service centres for in-person inspection, or use verifiable insured shipping. Never share sensitive OTPs or banking credentials.",
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = LEGAL_DOCS[slug];
  return {
    title: doc ? `${doc.title} (Draft)` : "Legal Document",
  };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = LEGAL_DOCS[slug];
  if (!doc) notFound();

  const { settings } = await getSiteSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: `${doc.title} (Draft)` },
        ]}
      />

      <div className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
        <Badge variant="warning">Draft — Needs Legal Review</Badge>
        <h1 className="font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          {doc.title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{doc.summary}</p>
      </div>

      <Alert variant="warning" title="Notice">
        This document is an initial draft prepared for WatchoSpec v1 and must
        be reviewed by qualified legal counsel before formal compliance claims
        are made.
      </Alert>

      <Card variant="surface" className="p-6 sm:p-8 space-y-6">
        {doc.sections.map((section) => (
          <section key={section.heading} className="space-y-2">
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              {section.heading}
            </h2>
            <p className="prose-measure text-sm leading-relaxed text-[var(--text-secondary)]">
              {section.body}
            </p>
          </section>
        ))}

        <div className="border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-secondary)]">
          Questions regarding this draft may be directed to{" "}
          <a
            href={`mailto:${settings.contact_gmail}`}
            className="text-[var(--accent-text)] underline underline-offset-4"
          >
            {settings.contact_gmail}
          </a>
          .
        </div>
      </Card>
    </div>
  );
}
