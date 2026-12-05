import type { NextRequest } from "next/server";
import { renderCompareOgCard } from "@/lib/og/compare-og";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const watchesParam = request.nextUrl.searchParams.get("watches") ?? "";
  const slugs = watchesParam
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return renderCompareOgCard(slugs.length >= 2 ? slugs : undefined);
}
