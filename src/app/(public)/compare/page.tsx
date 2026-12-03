import type { Metadata } from "next";
import { PhasePreviewPage } from "@/components/layout/PhasePreviewPage";

export const metadata: Metadata = {
  title: "Compare Watches",
  description:
    "Side-by-side watch specification comparison engine with objective Green-Bar winner highlighting.",
};

export default function ComparePage() {
  return (
    <PhasePreviewPage
      breadcrumbLabel="Compare"
      kicker="Flagship Engine"
      title="Watch Comparison Engine"
      description="Compare 2 to 4 watches side by side with sticky headers, grouped rows (Movement, Dimensions, Materials, Performance, Value), Differences-Only toggle, and Green-Bar objective winners."
      phaseLabel="Phase 3"
      highlights={[
        "Objective Green-Bar rules for Water Resistance (ATM/m), Crystal Material, Case Material, Power Reserve / Battery Life, Warranty, SpecoScore, and Value dominance.",
        "Neutral handling for subjective dimensions (diameter, thickness, lug-to-lug, dial color, strap) and ties.",
        "Shareable comparison URLs and saved comparisons in your user dashboard.",
      ]}
    />
  );
}
