import type { Metadata } from "next";
import { PhasePreviewPage } from "@/components/layout/PhasePreviewPage";

export const metadata: Metadata = {
  title: "Pro Fit Guide",
  description: "Manual wrist circumference to case diameter and lug-to-lug fit calculator.",
};

export default function ProGuidePage() {
  return (
    <PhasePreviewPage
      breadcrumbLabel="Pro Fit Guide"
      kicker="Sizing Calculator"
      title="Pro Fit Guide"
      description="Calculate practical case diameter and lug-to-lug fit ranges from your wrist circumference (cm or inches), budget in INR, and preferred watch style."
      phaseLabel="Phase 6"
      highlights={[
        "Uses configurable anthropometric wrist-span ratios stored in site_settings.",
        "Matches real published catalogue watches within your INR budget and style.",
        "Plain-language guidance on lug overhang and dial-to-bezel visual proportions.",
      ]}
    />
  );
}
