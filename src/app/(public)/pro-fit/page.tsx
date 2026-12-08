import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { ProFitMatcher } from "@/components/pro-fit/ProFitMatcher";
import { getPublishedWatches } from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pro Fit Guide — Wrist Size & Skin-Tone Dial Matcher",
  description:
    "Interactive wrist circumference (5.5\" to 8.0+\" / 14–20.5 cm) lug-to-lug proportion calculator and Indian skin-tone & outfit dial matcher on WatchoSpec.",
  openGraph: {
    type: "website",
    title: "WatchoSpec Pro Fit Guide — Wrist Fit & Dial Matcher",
    description:
      "Check lug-to-lug overhang risk, compare watch sizes on your exact wrist circumference, and match dial colors to your skin undertone and occasion.",
    url: "/pro-fit",
    images: [
      {
        url: "/api/og?title=Pro%20Fit%20Guide%20%26%20Dial%20Matcher&subtitle=Wrist%20Sizing%20(5.5%22%E2%80%938.0%2B%22)%20%E2%80%A2%20Skin-Tone%20Matcher",
        width: 1200,
        height: 630,
        alt: "WatchoSpec Pro Fit Guide — Wrist Fit & Dial Matcher",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WatchoSpec Pro Fit Guide — Wrist Fit & Dial Matcher",
    description:
      "Calculate ideal watch diameter & lug-to-lug proportions and match dial colors for Indian outfits & skin tones.",
    images: ["/api/og"],
  },
};

export default async function ProFitPage() {
  const [{ watches }, { settings }] = await Promise.all([
    getPublishedWatches(),
    getSiteSettings(),
  ]);
  const proFitWatches = watches.slice(0, 60);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Pro Fit Guide" }]}
      />
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="editorial-kicker">Sizing &amp; Horological Styling</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Pro Fit Guide &amp; Dial Matcher
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Dial in practical case diameters and lug-to-lug spans for wrists from
          14 cm (5.5&quot;) to 20.5 cm (8.0+&quot;), plus curated dial and strap
          pairings across Fair, Wheatish, and Dusky undertones.
        </p>
      </div>

      <ProFitMatcher
        watches={proFitWatches}
        proGuideSettings={settings.pro_guide_settings}
        proModePriceInr={settings.pro_mode_price_inr}
        mode="studio"
      />
    </div>
  );
}
