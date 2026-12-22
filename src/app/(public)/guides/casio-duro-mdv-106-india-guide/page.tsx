import type { Metadata } from "next";
import {
  buildGuideMetadata,
  GuideRouteShell,
} from "@/components/guides/GuideRouteShell";

export const revalidate = 3600;
const GUIDE_SLUG = "casio-duro-mdv-106-india-guide";

export const metadata: Metadata = buildGuideMetadata(GUIDE_SLUG);

export default async function CasioDuroMdv106IndiaGuidePage() {
  return <GuideRouteShell slug={GUIDE_SLUG} />;
}
