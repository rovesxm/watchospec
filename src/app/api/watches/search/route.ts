import { NextResponse, type NextRequest } from "next/server";
import { getPublishedBrands, getPublishedWatches } from "@/lib/data/catalogue";
import type {
  CatalogueSort,
  StrapFilter,
  WatchGenderFilter,
  WatchStyleFilter,
} from "@/lib/domain/catalogue";
import { isSupabaseConfigured } from "@/lib/env";
import { createStatelessReadClient, withSupabaseTimeout } from "@/lib/supabase/public-read";
import type { MovementType, WatchWithRelations } from "@/types/database";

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

  // When live Supabase has >= 1,000 published watches and no client-only
  // style/strap/gender composite filter is active, use direct SQL ilike + range pagination.
  let directSupabasePayload: {
    watches: WatchWithRelations[];
    total: number;
    totalPages: number;
  } | null = null;

  if (
    isSupabaseConfigured() &&
    style === "all" &&
    gender === "all" &&
    strap === "all" &&
    !includeBrands
  ) {
    const db = createStatelessReadClient();
    if (db) {
      const countRes = await withSupabaseTimeout(
        db
          .from("watches")
          .select("id", { count: "exact", head: true })
          .eq("status", "published"),
        { data: null, error: { message: "timeout" } },
        1500
      );
      const dbTotal = "count" in countRes ? (countRes.count ?? 0) : 0;
      if (dbTotal >= 1000) {
        let query = db
          .from("watches")
          .select("*, brand:brands!inner(*), images:watch_images(*), specoscore:specoscores(*)", {
            count: "exact",
          })
          .eq("status", "published");

        if (brand && brand !== "all") {
          query = query.eq("brand.slug", brand);
        }
        if (category && category !== "all") {
          query = query.eq("category", category);
        }
        if (movement && movement !== "all") {
          query = query.eq("movement_type", movement);
        }
        if (minPrice !== null) query = query.gte("price_inr", minPrice);
        if (maxPrice !== null) query = query.lte("price_inr", maxPrice);
        if (minDiameter !== null) query = query.gte("case_diameter_mm", minDiameter);
        if (maxDiameter !== null) query = query.lte("case_diameter_mm", maxDiameter);
        if (minWaterResistance !== null) {
          query = query.gte("water_resistance_m", minWaterResistance);
        }

        if (q) {
          const safeQ = q.replace(/[%_,()]/g, " ").trim();
          const { data: matchingBrands } = await withSupabaseTimeout(
            db.from("brands").select("id").ilike("name", `%${safeQ}%`).limit(25),
            { data: null, error: { message: "timeout" } },
            1200
          );
          const brandIds = (matchingBrands ?? []).map((b: { id: string }) => b.id);
          const orClauses = [
            `name.ilike.%${safeQ}%`,
            `reference_number.ilike.%${safeQ}%`,
            `model_number.ilike.%${safeQ}%`,
            `slug.ilike.%${safeQ}%`,
          ];
          if (brandIds.length > 0) {
            orClauses.push(`brand_id.in.(${brandIds.join(",")})`);
          }
          query = query.or(orClauses.join(","));
        }

        if (sort === "price_asc") {
          query = query.order("price_inr", { ascending: true, nullsFirst: false });
        } else if (sort === "price_desc") {
          query = query.order("price_inr", { ascending: false, nullsFirst: false });
        } else if (sort === "newest") {
          query = query.order("launch_year", { ascending: false, nullsFirst: false });
        } else {
          query = query.order("popularity_score", { ascending: false });
        }
        query = query.order("id", { ascending: true });

        const start = (page - 1) * limit;
        const dbRes = await withSupabaseTimeout(
          query.range(start, start + limit - 1),
          { data: null, error: { message: "timeout" } },
          3000
        );

        if (!dbRes.error && Array.isArray(dbRes.data)) {
          const total = "count" in dbRes && typeof dbRes.count === "number" ? dbRes.count : dbRes.data.length;
          directSupabasePayload = {
            watches: dbRes.data as unknown as WatchWithRelations[],
            total,
            totalPages: Math.max(1, Math.ceil(total / limit)),
          };
        }
      }
    }
  }

  if (directSupabasePayload) {
    return NextResponse.json({
      watches: directSupabasePayload.watches,
      total: directSupabasePayload.total,
      page: Math.min(page, directSupabasePayload.totalPages),
      totalPages: directSupabasePayload.totalPages,
      source: "supabase",
    });
  }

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
