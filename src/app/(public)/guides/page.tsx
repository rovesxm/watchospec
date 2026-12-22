import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Ruler } from "lucide-react";
import { Alert, Badge, Breadcrumb, ButtonLink, Card } from "@/components/ui";
import { WATCH_GUIDES } from "@/lib/data/guides";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Watch Buying Guides (India · INR)",
  description:
    "Spec-verified Indian watch buying guides under ₹5,000, under ₹10,000, Casio Duro MDV-106, and Argos Apollo 3—featuring only real database records and official Casio India MRPs.",
  alternates: {
    canonical: "/guides",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "WatchoSpec",
    url: "/guides",
    title: "Watch Buying Guides (India · INR) — WatchoSpec",
    description:
      "Honest, spec-verified watch buying guides in India with direct Store, Compare, and Pro Fit sizing links.",
    images: [
      {
        url: "/api/og?title=WatchoSpec%20Buying%20Guides&subtitle=Verified%20Specs%20%C2%B7%20Under%20%E2%82%B95k%20%C2%B7%20Under%20%E2%82%B910k%20%C2%B7%20Duro%20%C2%B7%20Argos",
        width: 1200,
        height: 630,
        alt: "WatchoSpec Buying Guides",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Watch Buying Guides (India · INR) — WatchoSpec",
    description: "Spec-verified Indian watch buying guides.",
    images: ["/api/og"],
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Guides" }]} />

      <div className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
        <p className="editorial-kicker">Buyer Guides · Verified Catalogue Only</p>
        <h1 className="font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          WatchoSpec Buying Guides
        </h1>
        <p className="prose-measure text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Shortlists built strictly from real, verified watches in our India
          catalogue—with honest wrist-fit trade-offs, official Casio India reference
          MRPs, and direct side-by-side comparison links.
        </p>
        <Alert variant="info" title="Reference Pricing & Disclosure">
          <div className="space-y-1 text-xs">
            <p>
              Street prices across Amazon India, Flipkart, and brand boutiques
              fluctuate frequently; official MRPs and recorded catalogue figures are
              shown for reference.
            </p>
            <p className="font-medium text-[var(--text-primary)]">
              As an Amazon Associate I earn from qualifying purchases.
            </p>
          </div>
        </Alert>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {WATCH_GUIDES.map((guide) => (
          <Card
            key={guide.slug}
            variant="surface"
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] p-6 space-y-5 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-gold)]/70 hover:shadow-md"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="brass">{guide.kicker}</Badge>
                <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                  {guide.watchCards.length} real picks
                </span>
              </div>
              <h2 className="font-editorial text-xl leading-snug text-[var(--text-primary)]">
                <Link
                  href={guide.href}
                  prefetch={true}
                  className="hover:underline underline-offset-4"
                >
                  {guide.title}
                </Link>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {guide.description}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <BookOpen className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                {guide.faqs.length} FAQs · Honest trade-offs
              </span>
              <ButtonLink href={guide.href} variant="primary" size="sm" className="gap-1.5">
                Read Guide
                <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
          </Card>
        ))}
      </div>

      <Card
        variant="surface"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-6 sm:flex-row sm:items-center"
      >
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            <Ruler className="h-3.5 w-3.5" />
            Pro Fit Tool
          </p>
          <p className="font-editorial text-lg text-[var(--text-primary)]">
            Match case diameter &amp; lug-to-lug to your exact wrist size
          </p>
        </div>
        <ButtonLink href="/pro-fit" variant="secondary" size="sm" className="shrink-0">
          Open Pro Fit Guide →
        </ButtonLink>
      </Card>
    </div>
  );
}
