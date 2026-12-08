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

  const probe = await supabase.from("brands").select("id").limit(1);
  if (probe.error) {
    console.error("Supabase brands check failed:", probe.error.code, probe.error.message);
    if (probe.error.code === "42501" || /permission denied/i.test(probe.error.message)) {
      console.error(
        "\nAction required: Execute supabase/migrations/0014_300_brands_2000_watches.sql in Supabase SQL Editor first to GRANT privileges to service_role."
      );
    }
    process.exit(1);
  }

  const rawPath = path.resolve(process.cwd(), "src/data/worldBrands.json");
  const worldBrands = JSON.parse(fs.readFileSync(rawPath, "utf8"));

  const FEATURED = new Set([
    "alba",
    "audemars-piguet",
    "bangalore-watch-company",
    "blancpain",
    "breguet",
    "breitling",
    "cartier",
    "casio",
    "citizen",
    "dwc",
    "g-shock",
    "grand-seiko",
    "hamilton",
    "hmt",
    "hublot",
    "iwc-schaffhausen",
    "jaeger-lecoultre",
    "jaipur-watch-company",
    "longines",
    "omega",
    "orient",
    "oris",
    "panerai",
    "patek-philippe",
    "rolex",
    "seiko",
    "tag-heuer",
    "timex",
    "tissot",
    "titan",
    "tudor",
    "zenith",
    "zodiac",
  ]);

  const rows = worldBrands.map((b) => ({
    name: b.name,
    slug: b.slug,
    country: b.country,
    founding_year: b.founding_year,
    founder: b.founder ?? null,
    specialty: b.specialty ?? null,
    iconic_collections: Array.isArray(b.iconic_collections)
      ? b.iconic_collections
      : [],
    official_url: b.official_url,
    story: b.story,
    is_featured: FEATURED.has(b.slug),
    is_sample: false,
  }));

  let useExtendedCols = true;
  let upserted = 0;
  const BATCH_SIZE = 100;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const chunk = rows.slice(i, i + BATCH_SIZE).map((r) => {
      if (useExtendedCols) return r;
      const { founder: _f, specialty: _s, iconic_collections: _c, ...base } = r;
      void _f;
      void _s;
      void _c;
      return base;
    });

    let res = await supabase
      .from("brands")
      .upsert(chunk, { onConflict: "slug" });

    if (
      res.error &&
      useExtendedCols &&
      /founder|specialty|iconic_collections|column/i.test(res.error.message ?? "")
    ) {
      useExtendedCols = false;
      const baseChunk = chunk.map((r) => {
        const { founder: _f, specialty: _s, iconic_collections: _c, ...base } = r;
        void _f;
        void _s;
        void _c;
        return base;
      });
      res = await supabase
        .from("brands")
        .upsert(baseChunk, { onConflict: "slug" });
    }

    if (res.error) {
      console.error(`Batch ${i}-${i + chunk.length} failed:`, res.error.code, res.error.message);
      process.exit(1);
    }

    upserted += chunk.length;
    console.log(`Upserted brands batch: ${upserted}/${rows.length}`);
  }

  const { count } = await supabase
    .from("brands")
    .select("id", { count: "exact", head: true });
  console.log(`Done! Live Supabase public.brands count: ${count ?? upserted}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
