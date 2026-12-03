import type { Metadata } from "next";
import { PhasePreviewPage } from "@/components/layout/PhasePreviewPage";

export const metadata: Metadata = {
  title: "Watch Reviews",
  description: "Structured watch reviews and SpecoScore breakdowns on WatchoSpec.",
};

export default function ReviewsPage() {
  return (
    <PhasePreviewPage
      breadcrumbLabel="Reviews"
      kicker="Editorial Reviews"
      title="Hands-On Watch Reviews"
      description="Structured evaluations covering design and finishing, movement, comfort and fit, water resistance, and Indian retail value."
      phaseLabel="Phase 5"
      highlights={[
        "Draft and published editorial workflow controlled in /owner.",
        "Category filtering, search, related reviews, and SpecoScore breakdown.",
        "Strict adherence to verified specs—no fabricated scores or ratings.",
      ]}
    />
  );
}
