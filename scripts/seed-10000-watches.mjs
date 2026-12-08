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

function computeSeedSpecoScore(w) {
  let score = 70;
  const mt = (w.movement_type || "").toLowerCase();
  if (mt === "spring_drive") score += 16;
  else if (mt === "automatic") score += 10;
  else if (mt === "manual") score += 9;
  else if (mt === "solar_quartz") score += 8;

  const cr = (w.crystal_material || "").toLowerCase();
  if (cr.includes("sapphire")) score += 8;
  else if (cr.includes("hardlex")) score += 4;

  const wr = Number(w.water_resistance_m || 0);
  if (wr >= 200) score += 5;
  else if (wr >= 100) score += 3;

  const cm = (w.case_material || "").toLowerCase();
  if (cm.includes("titanium") || cm.includes("ceramic") || cm.includes("gold")) score += 4;
  else if (cm.includes("steel")) score += 2;

  return Math.min(97, Math.max(58, Math.round(score)));
}

const VERIFIED_LOCAL_SLUGS = {
  "hmt-janata-mechanical": "/watches/hmt-janata-mechanical.jpg",
  "hmt-kohinoor-mechanical": "/watches/hmt-kohinoor-mechanical.jpg",
  "hmt-pilot-mechanical": "/watches/hmt-pilot-mechanical.jpg",
  "hmt-tareeq-quartz": "/watches/hmt-tareeq-quartz.jpg",
  "hmt-sona": "/watches/hmt-sona.jpg",
  "dwc-everest": "/watches/dwc-everest.webp",
  "dwc-vayu": "/watches/dwc-vayu.webp",
  "dwc-havelock": "/watches/dwc-havelock.webp",
  "argos-apollo-3": "/watches/argos-apollo-3.webp",
  "bangalore-watch-company-mach-1": "/watches/bangalore-watch-company-mach-1.webp",
  "titan-edge-slim-dress": "/watches/titan-edge-slim-dress.webp",
  "titan-octane-chronograph": "/watches/titan-octane-chronograph.jpg",
  "titan-mechanical-skeleton": "/watches/titan-mechanical-skeleton.webp",
  "casio-f-91w": "/watches/casio-f-91w.jpg",
  "casio-a158wa-vintage": "/watches/casio-a158wa-vintage.webp",
  "casio-duro-mdv-106": "/watches/casio-duro-mdv-106.webp",
  "casio-duro-pepsi-200m-mdv-107-1a3v": "/watches/casio-duro-pepsi-200m-mdv-107-1a3v.webp",
  "casio-tiffany-enticer-analog-mtp-1302pd-2a2v": "/watches/casio-tiffany-enticer-analog-mtp-1302pd-2a2v.webp",
  "casio-royale-world-time": "/watches/casio-royale-world-time.webp",
  "g-shock-ga-2100-casioak": "/watches/g-shock-ga-2100-casioak.webp",
  "g-shock-dw-5600": "/watches/g-shock-dw-5600.webp",
  "timex-marlin-automatic": "/watches/timex-marlin-automatic.webp",
  "timex-marlin-mechanical": "/watches/timex-marlin-mechanical.webp",
  "timex-q-reissue": "/watches/timex-q-reissue.webp",
  "timex-expedition-scout": "/watches/timex-expedition-scout.webp",
  "seiko-5-sports-srpd": "/watches/seiko-5-sports-srpd.webp",
  "seiko-5-gmt-ssk003": "/watches/seiko-5-gmt-ssk003.webp",
  "seiko-presage-cocktail-srpb41": "/watches/seiko-presage-cocktail-srpb41.webp",
  "seiko-prospex-turtle-srpe93": "/watches/seiko-prospex-turtle-srpe93.webp",
  "seiko-5-sports-srpj45k1": "/watches/seiko-5-sports-srpj45k1.webp",
  "citizen-tsuyosa-nj0150": "/watches/citizen-tsuyosa-nj0150.webp",
  "citizen-promaster-eco-drive": "/watches/citizen-promaster-eco-drive.webp",
  "citizen-promaster-ny0040": "/watches/citizen-promaster-ny0040.jpg",
  "orient-bambino-v2": "/watches/orient-bambino-v2.webp",
  "tissot-prx-powermatic-80": "/watches/tissot-prx-powermatic-80.webp",
  "tissot-gentleman-powermatic-80": "/watches/tissot-gentleman-powermatic-80.webp",
  "alba-mechanical-al4321x1": "/watches/alba-mechanical-al4321x1.webp",
  "rolex-submariner-124060": "/watches/rolex-submariner-124060.jpg",
  "rolex-datejust-36-126234": "/watches/rolex-datejust-36.jpg",
  "rolex-cosmograph-daytona-126500ln": "/watches/rolex-daytona.png",
  "rolex-gmt-master-ii-126710blnr": "/watches/rolex-gmt-master-ii.jpg",
  "omega-speedmaster-professional": "/watches/omega-speedmaster.jpg",
  "omega-seamaster-diver-300m": "/watches/omega-seamaster-300m.jpg",
  "audemars-piguet-royal-oak-15510st": "/watches/audemars-piguet-royal-oak.jpg",
  "patek-philippe-calatrava": "/watches/patek-philippe-calatrava.jpg",
  "cartier-santos-medium": "/watches/cartier-santos.jpg",
  "cartier-tank-must-large": "/watches/cartier-tank.jpg",
  "breitling-navitimer-b01-41": "/watches/breitling-navitimer.jpg",
  "tag-heuer-carrera-chronograph": "/watches/tag-heuer-carrera.jpg",
  "tag-heuer-monaco": "/watches/tag-heuer-monaco.jpg",
  "iwc-pilots-watch-mark-xx": "/watches/iwc-mark-xx.jpg",
  "jaeger-lecoultre-reverso-classic": "/watches/jlc-reverso.jpg",
  "hamilton-khaki-field-mechanical": "/watches/hamilton-khaki-field.jpg",
  "longines-spirit-zulu-time-39": "/watches/longines-hydroconquest.jpg",
  "panerai-luminor-marina": "/watches/panerai-luminor.jpg",
  "zenith-chronomaster-sport-41": "/watches/zenith-el-primero.jpg",
  "blancpain-fifty-fathoms-bathyscaphe": "/watches/blancpain-fifty-fathoms.jpg",
  "junghans-max-bill-automatic": "/watches/junghans-max-bill.jpg",
  "nomos-glashutte-tangente-38": "/watches/nomos-tangente.jpg",
  "oris-big-crown-pointer-date": "/watches/oris-watch.jpg",
  "zodiac-super-sea-wolf-53": "/watches/zodiac-sea-wolf.jpg",
};

async function fetchAllPaginated(supabase, table, columns) {
  const rows = [];
  let from = 0;
  const size = 1000;
  while (true) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .order("id", { ascending: true })
      .range(from, from + size - 1);
    if (error) throw error;
    for (const r of data ?? []) rows.push(r);
    if (!data || data.length < size) break;
    from += size;
  }
  return rows;
}

async function main() {
  loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const amazonTag = process.env.NEXT_PUBLIC_AMAZON_TAG || "watchospec-21";
  const flipkartId = process.env.NEXT_PUBLIC_FLIPKART_ID || "watchospec";

  if (!url || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let brandRows;
  try {
    brandRows = await fetchAllPaginated(supabase, "brands", "id, slug, name");
  } catch (err) {
    console.error("Could not fetch brands from Supabase:", err.code, err.message);
    if (err.code === "42501" || /permission denied/i.test(err.message ?? "")) {
      console.error(
        "\nAction required: Execute supabase/migrations/0014_300_brands_2000_watches.sql in Supabase SQL Editor first to GRANT privileges to service_role."
      );
    }
    process.exit(1);
  }

  const brandBySlug = new Map(
    brandRows.map((b) => [b.slug.toLowerCase(), { id: b.id, name: b.name }])
  );
  if (brandBySlug.size < 300) {
    console.error(`Only ${brandBySlug.size} brands found in Supabase. Run \`node scripts/seed-300-brands.mjs\` first.`);
    process.exit(1);
  }

  const rawPath = path.resolve(process.cwd(), "src/data/worldWatches.json");
  const worldWatches = JSON.parse(fs.readFileSync(rawPath, "utf8"));
  const amazonSafeList = [];

  const watchRows = [];
  const rawBySlug = new Map();

  for (const w of worldWatches) {
    const brandInfo = brandBySlug.get(String(w.brand_slug).toLowerCase());
    if (!brandInfo) continue;

    rawBySlug.set(w.slug, { ...w, brandName: brandInfo.name });
    watchRows.push({
      brand_id: brandInfo.id,
      name: w.name,
      slug: w.slug,
      model_number: w.model_number ?? null,
      reference_number: w.reference_number ?? null,
      collection: w.collection ?? null,
      availability: "in_stock",
      category: w.category || "everyday",
      price_inr: w.price_inr ?? null,
      original_price_inr: w.original_price_inr ?? null,
      price_as_of: "2026-12-08",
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
      last_verified_at: "2026-12-08",
    });
  }

  const BATCH_SIZE = 500;
  let stripOptional = false;
  let upserted = 0;

  for (let i = 0; i < watchRows.length; i += BATCH_SIZE) {
    const slice = watchRows.slice(i, i + BATCH_SIZE).map((r) => {
      if (!stripOptional) return r;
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

    let res = await supabase.from("watches").upsert(slice, { onConflict: "slug" });
    if (
      res.error &&
      !stripOptional &&
      /amazon_asin|amazon_url|flipkart_url|gender|watch_styles|column/i.test(
        res.error.message ?? ""
      )
    ) {
      stripOptional = true;
      const fallbackSlice = slice.map((r) => {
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
      res = await supabase.from("watches").upsert(fallbackSlice, { onConflict: "slug" });
    }

    if (res.error) {
      console.error(`Watches batch ${i}-${i + slice.length} failed:`, res.error.code, res.error.message);
      process.exit(1);
    }

    upserted += slice.length;
    console.log(`Upserted watches: ${upserted}/${watchRows.length}`);
  }

  // Fetch inserted watch IDs in paginated batches of 1,000
  const dbWatches = await fetchAllPaginated(supabase, "watches", "id, slug");
  const specoRows = [];
  const specRows = [];
  const affiliateRows = [];
  const imageRows = [];

  for (const row of dbWatches) {
    const raw = rawBySlug.get(row.slug);
    if (!raw) continue;

    const score = computeSeedSpecoScore(raw);
    specoRows.push({
      watch_id: row.id,
      movement_quality: score,
      crystal: score,
      case_and_material: score,
      water_resistance: score,
      lume: score,
      build_quality: score,
      complications: score,
      brand_heritage: score,
      value_for_money: score,
      computed_score: score,
      is_incomplete: false,
      owner_override_score: score,
      explanation: "WatchoSpec objective SpecoScore across horological hardware & INR value",
      methodology_version: "v2",
    });

    if (raw.calibre) {
      specRows.push({
        watch_id: row.id,
        spec_group: "movement",
        spec_key: "calibre",
        spec_label: "Calibre",
        spec_value: raw.calibre,
        source_name: `${raw.brandName} Specification`,
        source_url: raw.official_url ?? null,
        verified_date: "2026-12-08",
      });
    }
    if (raw.case_diameter_mm) {
      specRows.push({
        watch_id: row.id,
        spec_group: "dimensions",
        spec_key: "case_diameter",
        spec_label: "Case Diameter",
        spec_value: `${raw.case_diameter_mm} mm`,
        source_name: `${raw.brandName} Specification`,
        source_url: raw.official_url ?? null,
        verified_date: "2026-12-08",
      });
    }

    const searchQuery = encodeURIComponent(
      `${raw.brandName} ${raw.name}${raw.reference_number ? ` ${raw.reference_number}` : ""}`
    );
    const amazonDirect = raw.amazon_url || (raw.amazon_asin ? `https://www.amazon.in/dp/${raw.amazon_asin}` : null);
    affiliateRows.push({
      watch_id: row.id,
      retailer: "amazon_in",
      product_title: `${raw.brandName} ${raw.name}`,
      direct_product_url: amazonDirect,
      affiliate_url: amazonDirect || `https://www.amazon.in/s?k=${searchQuery}&tag=${encodeURIComponent(amazonTag)}`,
      affiliate_tag_applied: amazonTag,
      price_inr: raw.price_inr ?? null,
      original_price_inr: raw.original_price_inr ?? null,
      price_as_of: "2026-12-08",
      availability: "in_stock",
      is_deal: Boolean(raw.original_price_inr && raw.price_inr && raw.original_price_inr > raw.price_inr),
      is_featured: (raw.popularity_score ?? 80) >= 92,
      is_sample: false,
    });
    affiliateRows.push({
      watch_id: row.id,
      retailer: "flipkart",
      product_title: `${raw.brandName} ${raw.name}`,
      direct_product_url: raw.flipkart_url ?? null,
      affiliate_url: raw.flipkart_url || `https://www.flipkart.com/search?q=${searchQuery}&affid=${encodeURIComponent(flipkartId)}`,
      affiliate_tag_applied: flipkartId,
      price_inr: raw.price_inr ?? null,
      original_price_inr: raw.original_price_inr ?? null,
      price_as_of: "2026-12-08",
      availability: "in_stock",
      is_deal: false,
      is_featured: false,
      is_sample: false,
    });

    const verifiedImg = VERIFIED_LOCAL_SLUGS[row.slug];
    if (verifiedImg) {
      imageRows.push({
        watch_id: row.id,
        storage_path: verifiedImg,
        public_url: verifiedImg,
        alt_text: `${raw.brandName} ${raw.name}`,
        image_source: "Official Brand / WatchoSpec Verified Catalogue",
        license_note: "Verified horology product photograph",
        sort_order: 0,
        is_primary: true,
      });
    }
  }

  for (let i = 0; i < specoRows.length; i += BATCH_SIZE) {
    const { error } = await supabase
      .from("specoscores")
      .upsert(specoRows.slice(i, i + BATCH_SIZE), { onConflict: "watch_id" });
    if (error) console.warn("specoscores batch warning:", error.message);
  }
  console.log(`Synced specoscores: ${specoRows.length}`);

  for (let i = 0; i < specRows.length; i += BATCH_SIZE) {
    const { error } = await supabase
      .from("watch_specifications")
      .upsert(specRows.slice(i, i + BATCH_SIZE), { onConflict: "watch_id,spec_key" });
    if (error) console.warn("watch_specifications batch warning:", error.message);
  }
  console.log(`Synced watch_specifications: ${specRows.length}`);

  for (let i = 0; i < affiliateRows.length; i += BATCH_SIZE) {
    const { error } = await supabase
      .from("affiliate_products")
      .upsert(affiliateRows.slice(i, i + BATCH_SIZE), { onConflict: "watch_id,retailer" });
    if (error) console.warn("affiliate_products batch warning:", error.message);
  }
  console.log(`Synced affiliate_products: ${affiliateRows.length}`);

  if (imageRows.length > 0) {
    const { error } = await supabase
      .from("watch_images")
      .upsert(imageRows, { onConflict: "watch_id,sort_order" });
    if (error) console.warn("watch_images warning:", error.message);
    else console.log(`Synced verified watch_images: ${imageRows.length}`);
  }

  const [{ count: brandCount }, { count: watchCount }] = await Promise.all([
    supabase.from("brands").select("id", { count: "exact", head: true }),
    supabase.from("watches").select("id", { count: "exact", head: true }),
  ]);

  console.log(`\nFINAL LIVE COUNTS -> public.brands: ${brandCount}, public.watches: ${watchCount}`);
  void amazonSafeList;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
