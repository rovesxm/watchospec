import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function inferMovementKind(mt) {
  if (mt === "automatic" || mt === "manual") return "mechanical";
  if (mt === "quartz" || mt === "solar_quartz" || mt === "digital") return "quartz";
  return "other";
}

function inferCaseMaterialTier(cm) {
  if (!cm) return null;
  const v = cm.toLowerCase();
  if (v.includes("titanium") || v.includes("ceramic")) return "titanium_ceramic";
  if (v.includes("steel")) return "steel_316l";
  if (v.includes("brass") || v.includes("alloy") || v.includes("resin")) return "brass_alloy_resin";
  if (v.includes("gold") || v.includes("platinum")) return "precious_metal";
  return "other";
}

function inferCrystalTier(cr) {
  if (!cr) return null;
  const v = cr.toLowerCase();
  if (v.includes("sapphire")) return "sapphire";
  if (v.includes("hardlex") || v.includes("mineral")) return "hardlex_mineral";
  if (v.includes("acrylic") || v.includes("hesalite") || v.includes("resin")) return "acrylic";
  return "other";
}

async function fetchAllBrandMap(supabase) {
  const map = new Map();
  let from = 0;
  const size = 1000;
  while (true) {
    const { data, error } = await supabase
      .from("brands")
      .select("id, slug")
      .order("id", { ascending: true })
      .range(from, from + size - 1);
    if (error) {
      throw error;
    }
    for (const row of data ?? []) {
      map.set(row.slug.toLowerCase(), row.id);
    }
    if (!data || data.length < size) break;
    from += size;
  }
  return map;
}

async function main() {
  loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let brandMap;
  try {
    brandMap = await fetchAllBrandMap(supabase);
  } catch (err) {
    console.error("Could not fetch brands from Supabase:", err.code, err.message);
    if (err.code === "42501" || /permission denied/i.test(err.message ?? "")) {
      console.error(
        "\nAction required: Execute supabase/migrations/0014_300_brands_2000_watches.sql in Supabase SQL Editor first to GRANT privileges to service_role."
      );
    }
    process.exit(1);
  }

  if (brandMap.size === 0) {
    console.error("No brands found in Supabase. Run `node scripts/seed-300-brands.mjs` first.");
    process.exit(1);
  }

  const rawPath = path.resolve(process.cwd(), "src/data/worldWatches.json");
  const worldWatches = JSON.parse(fs.readFileSync(rawPath, "utf8"));

  const rows = [];
  for (const w of worldWatches) {
    const brandId = brandMap.get(String(w.brand_slug).toLowerCase());
    if (!brandId) continue;

    rows.push({
      brand_id: brandId,
      name: w.name,
      slug: w.slug,
      model_number: w.model_number ?? null,
      reference_number: w.reference_number ?? null,
      collection: w.collection ?? null,
      availability: "in_stock",
      category: w.category || "everyday",
      price_inr: w.price_inr ?? null,
      original_price_inr: w.original_price_inr ?? null,
      price_as_of: "2026-12-05",
      movement_type: w.movement_type ?? "automatic",
      movement_kind: inferMovementKind(w.movement_type ?? "automatic"),
      movement_manufacturer: w.movement_manufacturer ?? null,
      calibre: w.calibre ?? null,
      power_reserve_hours: w.power_reserve_hours ?? null,
      power_reserve_display: w.power_reserve_display ?? null,
      case_diameter_mm: w.case_diameter_mm ?? null,
      case_thickness_mm: w.case_thickness_mm ?? null,
      lug_to_lug_mm: w.lug_to_lug_mm ?? null,
      lug_width_mm: w.lug_width_mm ?? null,
      case_material: w.case_material ?? null,
      case_material_tier: inferCaseMaterialTier(w.case_material),
      crystal_material: w.crystal_material ?? null,
      crystal_tier: inferCrystalTier(w.crystal_material),
      dial_color: w.dial_color ?? null,
      strap_material: w.strap_material ?? null,
      water_resistance_m: w.water_resistance_m ?? null,
      water_resistance_display: w.water_resistance_display ?? null,
      bezel: w.bezel ?? null,
      complications: Array.isArray(w.complications) ? w.complications : [],
      official_url: w.official_url ?? null,
      amazon_asin: w.amazon_asin ?? null,
      amazon_url: w.amazon_url ?? null,
      flipkart_url: w.flipkart_url ?? null,
      gender: w.gender ?? "unisex",
      watch_styles: Array.isArray(w.watch_styles) ? w.watch_styles : ["analog"],
      popularity_score: w.popularity_score ?? 80,
      status: "published",
      is_sample: false,
      last_verified_at: "2026-12-05",
    });
  }

  let stripOptional = false;
  let upserted = 0;
  const BATCH_SIZE = 250;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const makeChunk = (strip) =>
      rows.slice(i, i + BATCH_SIZE).map((r) => {
        if (!strip) return r;
        const {
          amazon_asin: _asin,
          amazon_url: _a,
          flipkart_url: _f,
          gender: _g,
          watch_styles: _ws,
          ...rest
        } = r;
        void _asin;
        void _a;
        void _f;
        void _g;
        void _ws;
        return rest;
      });

    let chunk = makeChunk(stripOptional);
    let res = await supabase
      .from("watches")
      .upsert(chunk, { onConflict: "slug" });

    if (
      res.error &&
      !stripOptional &&
      /amazon_asin|amazon_url|flipkart_url|gender|watch_styles|column/i.test(
        res.error.message ?? ""
      )
    ) {
      stripOptional = true;
      chunk = makeChunk(true);
      res = await supabase
        .from("watches")
        .upsert(chunk, { onConflict: "slug" });
    }

    if (res.error) {
      console.error(`Batch ${i}-${i + chunk.length} failed:`, res.error.code, res.error.message);
      process.exit(1);
    }

    upserted += chunk.length;
    console.log(`Upserted watches batch: ${upserted}/${rows.length}`);
  }

  const { count } = await supabase
    .from("watches")
    .select("id", { count: "exact", head: true });
  console.log(`Done! Live Supabase public.watches count: ${count ?? upserted}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
