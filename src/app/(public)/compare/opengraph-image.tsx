import { renderCompareOgCard } from "@/lib/og/compare-og";

export const runtime = "nodejs";
export const alt = "WatchoSpec Side-by-Side Watch Comparison";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function CompareOpenGraphImage() {
  return renderCompareOgCard();
}
