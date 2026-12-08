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

const VERIFIED_LOCAL_PATHS = new Set([
  "/watches/alba-mechanical-al4321x1.webp",
  "/watches/bangalore-watch-company-mach-1.webp",
  "/watches/casio-a158wa-vintage.webp",
  "/watches/casio-duro-mdv-106.webp",
  "/watches/casio-duro-pepsi-200m-mdv-107-1a3v.webp",
  "/watches/casio-f-91w.jpg",
  "/watches/casio-royale-world-time.webp",
  "/watches/casio-tiffany-enticer-analog-mtp-1302pd-2a2v.webp",
  "/watches/citizen-promaster-eco-drive.webp",
  "/watches/citizen-promaster-ny0040.jpg",
  "/watches/citizen-tsuyosa-nj0150.webp",
  "/watches/dwc-havelock.webp",
  "/watches/dwc-vayu.webp",
  "/watches/g-shock-dw-5600.webp",
  "/watches/g-shock-ga-2100-casioak.webp",
  "/watches/hmt-kohinoor-mechanical.jpg",
  "/watches/hmt-pilot-mechanical.jpg",
  "/watches/hmt-sona.jpg",
  "/watches/hmt-tareeq-quartz.jpg",
  "/watches/junghans-max-bill.jpg",
  "/watches/nomos-tangente.jpg",
  "/watches/orient-bambino-v2.webp",
  "/watches/seiko-5-gmt-ssk003.webp",
  "/watches/seiko-5-sports-srpd.webp",
  "/watches/seiko-5-sports-srpj45k1.webp",
  "/watches/seiko-presage-cocktail-srpb41.webp",
  "/watches/seiko-prospex-turtle-srpe93.webp",
  "/watches/timex-expedition-scout.webp",
  "/watches/timex-marlin-automatic.webp",
  "/watches/timex-marlin-mechanical.webp",
  "/watches/timex-q-reissue.webp",
  "/watches/tissot-gentleman-powermatic-80.webp",
  "/watches/tissot-prx-powermatic-80.webp",
  "/watches/titan-edge-slim-dress.webp",
  "/watches/titan-mechanical-skeleton.webp",
  "/watches/titan-octane-chronograph.jpg",
]);

function isVerifiedRow(row) {
  const url = String(row?.public_url || "").trim();
  if (!url) return false;
  if (url.startsWith("/watches/studio/")) return false;
  if (VERIFIED_LOCAL_PATHS.has(url)) return true;
  if (url.includes("/storage/v1/object/public/watch-images/")) return true;
  return row.is_verified === true;
}

async function main() {
  loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRole) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }

  const supabase = createClient(url, serviceRole, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const allRows = [];
  let from = 0;
  const pageSize = 1000;
  while (true) {
    const { data, error } = await supabase
      .from("watch_images")
      .select("id, watch_id, public_url, is_primary, is_verified")
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      if (String(error.message).includes("is_verified")) {
        const retry = await supabase
          .from("watch_images")
          .select("id, watch_id, public_url, is_primary")
          .order("id", { ascending: true })
          .range(from, from + pageSize - 1);
        if (retry.error) {
          console.error("watch_images query blocked:", retry.error.message);
          process.exit(2);
        }
        allRows.push(...(retry.data || []));
        if (!retry.data || retry.data.length < pageSize) break;
        from += pageSize;
        continue;
      }
      console.error("watch_images query failed:", error.message);
      process.exit(2);
    }
    allRows.push(...(data || []));
    if (!data || data.length < pageSize) break;
    from += pageSize;
  }

  const keepIds = [];
  const purgeIds = [];
  for (const row of allRows) {
    if (isVerifiedRow(row)) {
      keepIds.push(row.id);
    } else {
      purgeIds.push(row.id);
    }
  }

  console.log(
    JSON.stringify({
      totalScanned: allRows.length,
      verifiedKept: keepIds.length,
      unverifiedPurged: purgeIds.length,
    })
  );

  for (let i = 0; i < purgeIds.length; i += 200) {
    const chunk = purgeIds.slice(i, i + 200);
    const { error } = await supabase.from("watch_images").delete().in("id", chunk);
    if (error) {
      console.error("Purge delete error:", error.message);
      process.exit(2);
    }
  }

  for (let i = 0; i < keepIds.length; i += 200) {
    const chunk = keepIds.slice(i, i + 200);
    const { error } = await supabase
      .from("watch_images")
      .update({ is_verified: true })
      .in("id", chunk);
    if (error && !String(error.message).includes("is_verified")) {
      console.error("Verify update error:", error.message);
      process.exit(2);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
