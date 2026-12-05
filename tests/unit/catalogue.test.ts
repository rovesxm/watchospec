import { describe, expect, it } from "vitest";
import {
  filterAndSortWatches,
  parseWaterResistance,
} from "@/lib/domain/catalogue";
import {
  buildBrandModelKey,
  buildBrandRefKey,
  exportWatchesToCsv,
  parseAndValidateWatchCsv,
} from "@/lib/domain/csv-watches";
import { parseCsv, stringifyCsv } from "@/lib/domain/csv";
import { FALLBACK_WATCHES } from "@/lib/data/catalogue";
import { validateImageBuffer } from "@/lib/security/upload";
import { watchInputSchema } from "@/lib/validation/catalogue";

describe("Catalogue filtering, sorting & water resistance", () => {
  it("normalizes ATM, bar, and meter ratings consistently", () => {
    expect(parseWaterResistance("5 ATM")).toEqual({
      meters: 50,
      display: "5 ATM (50 m)",
    });
    expect(parseWaterResistance("10 bar")).toEqual({
      meters: 100,
      display: "10 ATM (100 m)",
    });
    expect(parseWaterResistance("200 m")).toEqual({
      meters: 200,
      display: "200 m (20 ATM)",
    });
  });

  it("filters starter watches by search query, brand, movement, and water resistance", () => {
    const seikoSearch = filterAndSortWatches(FALLBACK_WATCHES, { q: "PRX" });
    expect(seikoSearch).toHaveLength(1);
    expect(seikoSearch[0]?.slug).toBe("tissot-prx-powermatic-80");

    const divers = filterAndSortWatches(FALLBACK_WATCHES, {
      minWaterResistance: 200,
    });
    expect(divers.map((w) => w.slug).sort()).toEqual([
      "casio-duro-mdv-106",
      "citizen-promaster-eco-drive",
      "g-shock-dw-5600",
    ]);

    const smallDress = filterAndSortWatches(FALLBACK_WATCHES, {
      maxDiameter: 35,
      movement: "manual",
    });
    expect(smallDress.map((w) => w.slug).sort()).toEqual([
      "hmt-janata-mechanical",
      "timex-marlin-mechanical",
    ]);
  });
});

describe("CSV parser, export round-trip & duplicate detection", () => {
  it("parses quoted fields with embedded commas and escaped quotes", () => {
    const raw = 'brand,name,notes\r\n"Seiko","5 Sports, SRPD55","""Iconic"" diver"';
    const parsed = parseCsv(raw);
    expect(parsed).toHaveLength(2);
    expect(parsed[1]).toEqual(["Seiko", "5 Sports, SRPD55", '"Iconic" diver']);
  });

  it("flags duplicates against existing database keys and within the same CSV", () => {
    const csv = [
      "brand,name,reference_number,category,movement_type,price_inr,price_as_of,water_resistance,status",
      "Seiko,Alpinist SPB121,SPB121J1,field,automatic,65000,2026-12-04,20 bar,published",
      "Seiko,Alpinist Duplicate,SPB121J1,field,automatic,65000,2026-12-04,20 bar,published",
      "Tissot,PRX Powermatic 80,T137.407.11.041.00,everyday,automatic,68500,2026-12-04,10 bar,published",
      "Casio,,MDV106,diver,quartz,5000,2026-12-04,200 m,draft",
    ].join("\n");

    const report = parseAndValidateWatchCsv(csv, {
      slugs: new Set(["tissot-prx-powermatic-80"]),
      brandReferenceKeys: new Set([
        buildBrandRefKey("Tissot", "T137.407.11.041.00"),
      ]),
      brandModelKeys: new Set([buildBrandModelKey("Tissot", "T137.407")]),
    });

    expect(report.totalRows).toBe(4);
    expect(report.validRows).toHaveLength(1);
    expect(report.validRows[0]?.slug).toBe("seiko-alpinist-spb121");
    expect(report.validRows[0]?.water_resistance_m).toBe(200);
    expect(report.duplicates).toHaveLength(2);
    expect(report.duplicates[0]?.kind).toBe("duplicate_in_csv");
    expect(report.duplicates[1]?.kind).toBe("duplicate_in_db");
    expect(report.errors).toHaveLength(1);
  });

  it("exports watches to CSV and re-parses cleanly", () => {
    const csv = exportWatchesToCsv(
      FALLBACK_WATCHES.slice(0, 2).map((w) => ({
        brand_name: w.brand.name,
        name: w.name,
        slug: w.slug,
        model_number: w.model_number,
        reference_number: w.reference_number,
        collection: w.collection,
        launch_year: w.launch_year,
        availability: w.availability,
        category: w.category,
        price_inr: w.price_inr,
        original_price_inr: w.original_price_inr,
        price_as_of: w.price_as_of,
        movement_type: w.movement_type,
        movement_manufacturer: w.movement_manufacturer,
        calibre: w.calibre,
        power_reserve_hours: w.power_reserve_hours,
        power_reserve_display: w.power_reserve_display,
        case_diameter_mm: w.case_diameter_mm,
        case_thickness_mm: w.case_thickness_mm,
        lug_to_lug_mm: w.lug_to_lug_mm,
        lug_width_mm: w.lug_width_mm,
        case_material: w.case_material,
        crystal_material: w.crystal_material,
        dial_color: w.dial_color,
        strap_material: w.strap_material,
        water_resistance_display: w.water_resistance_display,
        lume: w.lume,
        complications: w.complications,
        bezel: w.bezel,
        clasp: w.clasp,
        weight_g: w.weight_g,
        warranty_months: w.warranty_months,
        official_url: w.official_url,
        last_verified_at: w.last_verified_at,
        status: w.status,
      }))
    );

    const parsed = parseCsv(csv);
    expect(parsed).toHaveLength(3);
    expect(stringifyCsv(["a"], [{ a: "1,2" }])).toBe('a\r\n"1,2"');
  });
});

describe("Image upload signature validation", () => {
  it("accepts valid PNG magic bytes and rejects spoofed MIME types", () => {
    const pngBytes = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
    ]);
    expect(validateImageBuffer(pngBytes.buffer, "image/png").ok).toBe(true);
    expect(validateImageBuffer(pngBytes.buffer, "image/jpeg").ok).toBe(false);

    const htmlBytes = new TextEncoder().encode("<html><script>alert(1)</script></html>");
    expect(validateImageBuffer(htmlBytes.buffer, "image/png").ok).toBe(false);
  });
});

describe("watchInputSchema optional blank & null handling", () => {
  it("accepts null and blank strings across all optional text, date, number, and URL fields", () => {
    const parsed = watchInputSchema.safeParse({
      brand_id: "00000000-0000-4000-8000-000000000103",
      name: "Seiko 5 Test",
      slug: null,
      model_number: "",
      reference_number: "  ",
      collection: null,
      launch_year: "",
      availability: "unknown",
      category: "everyday",
      price_inr: null,
      original_price_inr: "",
      price_as_of: null,
      movement_type: null,
      movement_manufacturer: null,
      calibre: "",
      power_reserve_hours: null,
      power_reserve_display: null,
      case_diameter_mm: "",
      case_thickness_mm: null,
      lug_to_lug_mm: null,
      lug_width_mm: null,
      case_material: "",
      crystal_material: null,
      dial_color: "",
      strap_material: null,
      water_resistance_input: "",
      lume: null,
      complications: null,
      bezel: null,
      clasp: null,
      weight_g: null,
      warranty_months: "",
      official_url: null,
      last_verified_at: null,
      status: "draft",
      source_name: "",
      source_url: null,
      verified_date: null,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.price_as_of).toBeNull();
      expect(parsed.data.official_url).toBeNull();
      expect(parsed.data.model_number).toBeNull();
      expect(parsed.data.reference_number).toBeNull();
      expect(parsed.data.complications).toEqual([]);
    }
  });

  it("still rejects invalid non-empty date and URL values", () => {
    expect(
      watchInputSchema.safeParse({
        brand_id: "00000000-0000-4000-8000-000000000103",
        name: "Seiko 5 Test",
        price_as_of: "04-12-2026",
      }).success
    ).toBe(false);

    expect(
      watchInputSchema.safeParse({
        brand_id: "00000000-0000-4000-8000-000000000103",
        name: "Seiko 5 Test",
        official_url: "ftp://example.com",
      }).success
    ).toBe(false);
  });
});
