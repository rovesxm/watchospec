import { NextResponse, type NextRequest } from "next/server";
import { getPublishedBrands, getPublishedWatches } from "@/lib/data/catalogue";
import type {
  CatalogueSort,
  StrapFilter,
  WatchGenderFilter,
  WatchStyleFilter,
} from "@/lib/domain/catalogue";
import type { MovementType } from "@/types/database";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const slugsParam = sp.get("slugs")?.trim() ?? "";
  if (slugsParam) {
    const requestedSlugs = slugsParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    const slugSet = new Set(requestedSlugs);
    const { watches, source } = await getPublishedWatches();
    const matched = watches.filter((w) => slugSet.has(w.slug));
    return NextResponse.json({
      watches: matched,
      total: matched.length,
      page: 1,
      totalPages: 1,
      source,
    });
  }

  const q = sp.get("q")?.trim() ?? "";
  const brand = sp.get("brand")?.trim() || "all";
  const category = sp.get("category")?.trim() || "all";
  const movement = (sp.get("movement")?.trim() || "all") as
    | MovementType
    | "all";
  const style = (sp.get("style")?.trim() || "all") as WatchStyleFilter;
  const gender = (sp.get("gender")?.trim() || "all") as WatchGenderFilter;
  const strap = (sp.get("strap")?.trim() || "all") as StrapFilter;
  const sort = (sp.get("sort")?.trim() || "popularity") as CatalogueSort;
  const includeBrands = sp.get("includeBrands") === "1";
  const verifiedOnly = sp.get("verifiedOnly") === "1";

  const parseNum = (val: string | null): number | null => {
    if (!val || val.trim() === "") return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  };

  const page = Math.max(1, Math.floor(parseNum(sp.get("page")) ?? 1));
  const limit = Math.min(
    60,
    Math.max(1, Math.floor(parseNum(sp.get("limit")) ?? 24))
  );
  const minPrice = parseNum(sp.get("minPrice"));
  const maxPrice = parseNum(sp.get("maxPrice"));
  const minDiameter = parseNum(sp.get("minDia"));
  const maxDiameter = parseNum(sp.get("maxDia"));
  const minWaterResistance =
    sp.get("minWr") && sp.get("minWr") !== "all"
      ? parseNum(sp.get("minWr"))
      : null;

  const { watches: filtered, source } = await getPublishedWatches({
    q,
    brand,
    movement,
    style,
    gender,
    strap,
    minPrice,
    maxPrice,
    minDiameter,
    maxDiameter,
    minWaterResistance,
    verifiedOnly,
    sort,
  });

  const categoryFiltered =
    category && category !== "all"
      ? filtered.filter((w) => w.category === category)
      : filtered;

  const total = categoryFiltered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const paginated = categoryFiltered.slice(start, start + limit);

  let brandsPayload:
    | Array<{
        id: string;
        slug: string;
        name: string;
        country: string | null;
        founding_year: number | null;
      }>
    | undefined;
  let totalBrandsCount: number | undefined;

  if (includeBrands) {
    const { brands } = await getPublishedBrands();
    totalBrandsCount = brands.length;
    const normQ = q.toLowerCase();
    const matched = normQ
      ? brands.filter(
          (b) =>
            b.name.toLowerCase().includes(normQ) ||
            b.slug.toLowerCase().includes(normQ) ||
            (b.country ?? "").toLowerCase().includes(normQ)
        )
      : brands.filter((b) => b.is_featured);
    brandsPayload = (matched.length > 0 ? matched : brands)
      .slice(0, 10)
      .map((b) => ({
        id: b.id,
        slug: b.slug,
        name: b.name,
        country: b.country,
        founding_year: b.founding_year,
      }));
  }

  return NextResponse.json({
    watches: paginated,
    total,
    page: safePage,
    totalPages,
    source,
    ...(brandsPayload !== undefined
      ? { brands: brandsPayload, totalBrands: totalBrandsCount }
      : {}),
  });
}
