import type { Metadata } from "next";
import { PhasePreviewPage } from "@/components/layout/PhasePreviewPage";

export const metadata: Metadata = {
  title: "Watch Deals",
  description: "Owner-curated affiliate watch deals in India with transparent as-of dates.",
};

export default function DealsPage() {
  return (
    <PhasePreviewPage
      breadcrumbLabel="Deals"
      kicker="Affiliate Catalogue"
      title="Curated Indian Watch Deals"
      description="Established watch brands across Amazon India, Flipkart, and official brand stores with explicit as-of dates and affiliate disclosures."
      phaseLabel="Phase 4"
      highlights={[
        "Owner-entered affiliate URLs with automatic click counting.",
        "Discount percentages shown only when both current and original retail prices are supplied.",
        "Clear affiliate disclosure on every deals and product page.",
      ]}
    />
  );
}
