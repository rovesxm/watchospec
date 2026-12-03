import type { Metadata } from "next";
import { PhasePreviewPage } from "@/components/layout/PhasePreviewPage";

export const metadata: Metadata = {
  title: "Year-End Awards",
  description: "WatchoSpec's annual horology honours across seven editorial categories.",
};

export default function AwardsPage() {
  return (
    <PhasePreviewPage
      breadcrumbLabel="Awards"
      kicker="Annual Honours"
      title="WatchoSpec Year-End Awards"
      description="Browse annual winners and runners-up across Best Design, Budget King, Best Automatic, Most Innovative, Best Reissue, Watch of the Year, and Biggest Disappointment."
      phaseLabel="Phase 5"
      highlights={[
        "Year-by-year archive managed in /owner.",
        "Distinctive cream-framed flashcard presentation for every category.",
        "Shareable winner cards once selections are published.",
      ]}
    />
  );
}
