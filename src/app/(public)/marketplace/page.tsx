import type { Metadata } from "next";
import { PhasePreviewPage } from "@/components/layout/PhasePreviewPage";

export const metadata: Metadata = {
  title: "Watch Marketplace",
  description: "Buy, sell, and rent traditional wristwatches across Indian states and cities.",
};

export default function MarketplacePage() {
  return (
    <PhasePreviewPage
      breadcrumbLabel="Marketplace"
      kicker="Classifieds"
      title="Indian Watch Marketplace"
      description="Moderated buy, sell, and rent listings filtered by Indian state, city, condition, box/invoice availability, and brand."
      phaseLabel="Phase 7 & 8"
      highlights={[
        "Explicit invoice available and box available checkboxes plus defect photo support.",
        "Private inquiry inbox (no real-time chat, no public contact leaks).",
        "Owner approval queue, user reports, and optional Razorpay-verified Promoted boosts (Phase 8).",
      ]}
    />
  );
}
