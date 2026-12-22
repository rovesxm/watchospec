import type { Metadata } from "next";
import {
  buildGuideMetadata,
  GuideRouteShell,
} from "@/components/guides/GuideRouteShell";

export const revalidate = 3600;
const GUIDE_SLUG = "best-watches-under-10000-india";

export const metadata: Metadata = buildGuideMetadata(GUIDE_SLUG);

export default async function BestWatchesUnder10000IndiaPage() {
  return <GuideRouteShell slug={GUIDE_SLUG} />;
}
