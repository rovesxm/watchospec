import type { Metadata } from "next";
import {
  buildGuideMetadata,
  GuideRouteShell,
} from "@/components/guides/GuideRouteShell";

export const revalidate = 3600;
const GUIDE_SLUG = "argos-watches-india-guide";

export const metadata: Metadata = buildGuideMetadata(GUIDE_SLUG);

export default async function ArgosWatchesIndiaGuidePage() {
  return <GuideRouteShell slug={GUIDE_SLUG} />;
}
