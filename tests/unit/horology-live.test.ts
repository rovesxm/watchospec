import { describe, expect, it } from "vitest";
import { buildWatchSuggestions } from "@/components/compare/WatchAutocompleteCombobox";
import { BRAND_STORIES, findBrandStory } from "@/data/brandStories";
import { EXPANDED_WATCHES } from "@/data/expandedCatalogue";
import {
  checkMarketplaceAuthenticity,
  DEMO_MARKETPLACE_LISTINGS,
  formatListingLocation,
  formatProvenanceSummary,
  INDIAN_REGIONS,
  INDIAN_STATES,
  INDIAN_UNION_TERRITORIES,
  maskSerialNumber,
} from "@/data/marketplaceListings";
import { findPreseededWatch, PRESEEDED_WATCHES } from "@/data/preseededWatches";
import { WATCH_DIRECTORY } from "@/data/watchDirectory";
import {
  getBrandFallbackWatchImage,
  getCategoryStudioFallbackImage,
  getLocalWatchImageBySlug,
  getVerifiedBrandModelWatchImage,
  isMismatchedLocalBrandPhoto,
  isVerifiedWatchImageUrl,
  LOCAL_WATCH_IMAGES,
} from "@/data/watchImages";
import { isSafeWatchImageUrl } from "@/lib/ai/watch-image";
import {
  extractedSpecsToWatchWithRelations,
  HOROLOGY_ONLY_REJECTION,
  isCompleteLiveSpecs,
  isSmartwatchQuery,
  liveExtractedWatchSchema,
  normalizeWatchQueryKey,
} from "@/lib/ai/gemini-watch";
import { FALLBACK_WATCHES } from "@/lib/data/catalogue";
import {
  buildIndianAffiliateOffersForWatch,
  getPrimaryBuyLinkForWatch,
} from "@/lib/domain/affiliates";
import {
  filterAndSortWatches,
  hasVerifiedWatchPhoto,
} from "@/lib/domain/catalogue";
import { evaluateComparison } from "@/lib/domain/comparison";
import {
  buildThemeStudioCssRules,
  CURATED_HOROLOGY_FONTS,
  THEME_STUDIO_PRESETS,
} from "@/lib/domain/theme-studio";
import { siteSettingsSchema } from "@/lib/validation/settings";
import { DEFAULT_SITE_SETTINGS, DEFAULT_THEME_STUDIO } from "@/types/database";

describe("Traditional horology filters (movement, style, gender, strap)", () => {
  it("filters skeleton/open-heart, digital, diver, and retro/vintage watches cleanly", () => {
    const skeleton = filterAndSortWatches(FALLBACK_WATCHES, {
      style: "skeleton_open_heart",
    });
    expect(skeleton.map((w) => w.slug)).toEqual(["seiko-5-sports-srpj45k1"]);

    const digital = filterAndSortWatches(FALLBACK_WATCHES, {
      style: "digital",
    });
    expect(digital.map((w) => w.slug)).toEqual(["g-shock-dw-5600"]);

    const leather = filterAndSortWatches(FALLBACK_WATCHES, {
      strap: "leather",
    });
    expect(leather.map((w) => w.slug).sort()).toEqual([
      "hmt-janata-mechanical",
      "timex-marlin-mechanical",
    ]);

    const nato = filterAndSortWatches(FALLBACK_WATCHES, {
      strap: "nato_fabric",
    });
    expect(nato.map((w) => w.slug)).toEqual(["seiko-5-sports-srpj45k1"]);

    const women = filterAndSortWatches(FALLBACK_WATCHES, {
      gender: "women",
    });
    expect(women.some((w) => w.slug === "timex-marlin-mechanical")).toBe(true);
  });

  it("excludes smartwatches/smart_hybrid entries from traditional catalogue", () => {
    const withSmartwatch = [
      ...FALLBACK_WATCHES,
      {
        ...FALLBACK_WATCHES[0]!,
        id: "smart-1",
        slug: "smart-hybrid-watch",
        category: "smart_hybrid" as const,
      },
    ];
    const results = filterAndSortWatches(withSmartwatch, {});
    expect(results.some((w) => w.slug === "smart-hybrid-watch")).toBe(false);
  });
});

describe("Gemini Live Compare smartwatch guard & comparison engine integration", () => {
  it("rejects smartwatches politely and permits traditional watches", () => {
    expect(isSmartwatchQuery("Apple Watch Series 10")).toBe(
      HOROLOGY_ONLY_REJECTION
    );
    expect(isSmartwatchQuery("Samsung Galaxy Watch 7")).toBe(
      HOROLOGY_ONLY_REJECTION
    );
    expect(isSmartwatchQuery("Garmin Fenix 8")).toBe(HOROLOGY_ONLY_REJECTION);
    expect(isSmartwatchQuery("Seiko Presage SRPB41")).toBeNull();
    expect(isSmartwatchQuery("Casio G-Shock DW-5600")).toBeNull();
    expect(normalizeWatchQueryKey("  Seiko   Presage  SRPB41 ")).toBe(
      "seiko presage srpb41"
    );
  });

  it("converts Gemini specs and applies objective Green-Bar rules while keeping diameter neutral", () => {
    const watchA = extractedSpecsToWatchWithRelations(
      liveExtractedWatchSchema.parse({
        is_smartwatch: false,
        brand: "Citizen",
        model_name: "Tsuyosa Automatic",
        reference: "NJ0150-81L",
        approx_inr_price: 34900,
        movement_type: "Automatic",
        calibre: "8210",
        power_reserve_hours: 40,
        case_diameter_mm: 40,
        lug_to_lug_mm: 45,
        thickness_mm: 11.7,
        case_material: "316L Stainless Steel",
        crystal_material: "Sapphire Crystal",
        water_resistance: "50 m",
        strap_material: "Stainless Steel Bracelet",
      })
    );

    const watchB = extractedSpecsToWatchWithRelations(
      liveExtractedWatchSchema.parse({
        is_smartwatch: false,
        brand: "Seiko",
        model_name: "Presage Cocktail Time",
        reference: "SRPB41J1",
        approx_inr_price: 45000,
        movement_type: "Automatic",
        calibre: "4R35",
        power_reserve_hours: 41,
        case_diameter_mm: 40.5,
        lug_to_lug_mm: 47.5,
        thickness_mm: 11.8,
        case_material: "Stainless Steel",
        crystal_material: "Box-shaped Hardlex",
        water_resistance: "50 m",
        strap_material: "Not available",
      })
    );

    const result = evaluateComparison(
      [watchA, watchB],
      DEFAULT_SITE_SETTINGS.specoscore_weights
    );

    const rows = result.groups.flatMap((g) => g.rows);
    const crystalRow = rows.find((r) => r.key === "crystal_material")!;
    const powerRow = rows.find((r) => r.key === "power_reserve")!;
    const waterRow = rows.find((r) => r.key === "water_resistance")!;
    const diameterRow = rows.find((r) => r.key === "case_diameter_mm")!;
    const strapRow = rows.find((r) => r.key === "strap_material")!;

    // Sapphire (Watch A) beats Hardlex (Watch B)
    expect(crystalRow.cells[0]?.isWinner).toBe(true);
    expect(crystalRow.cells[1]?.isWinner).toBe(false);

    // 41h (Watch B) beats 40h (Watch A)
    expect(powerRow.cells[1]?.isWinner).toBe(true);
    expect(powerRow.cells[0]?.isWinner).toBe(false);

    // Tied water resistance (50 m vs 50 m) stays neutral
    expect(waterRow.cells.every((c) => !c.isWinner)).toBe(true);

    // Personal preference Case Diameter stays strictly neutral
    expect(diameterRow.isObjective).toBe(false);
    expect(diameterRow.cells.every((c) => !c.isWinner)).toBe(true);

    // Unverified strap shows "Not available"
    expect(strapRow.cells[1]?.displayValue).toBe("Not available");
  });
});

describe("Curated Watch Directory & Autocomplete Suggestions", () => {
  it("contains 250+ deduplicated traditional wristwatches across all 12 requested brands with zero smartwatches", () => {
    expect(WATCH_DIRECTORY.length).toBeGreaterThanOrEqual(250);

    const brands = new Set(WATCH_DIRECTORY.map((w) => w.brand));
    for (const expected of [
      "Casio",
      "G-Shock",
      "Titan",
      "HMT",
      "Timex",
      "Seiko",
      "Citizen",
      "Tissot",
      "Orient",
      "Alba",
      "Fossil",
      "Maxima",
    ]) {
      expect(brands.has(expected)).toBe(true);
    }

    for (const item of WATCH_DIRECTORY) {
      expect(isSmartwatchQuery(`${item.brand} ${item.model_name}`)).toBeNull();
    }
  });

  it("groups In Catalogue, Verified Specs (Cache), and Quick Lookup cleanly without duplicates", () => {
    const catalogueItem = FALLBACK_WATCHES.find(
      (w) => w.slug === "g-shock-dw-5600"
    )!;
    const cachedWatch = extractedSpecsToWatchWithRelations(
      liveExtractedWatchSchema.parse({
        is_smartwatch: false,
        brand: "Orient",
        model_name: "Bambino Version 2 Cream",
        reference: "FAC00009N0",
        approx_inr_price: 22000,
        movement_type: "Automatic",
        calibre: "F6724",
        power_reserve_hours: 40,
        case_diameter_mm: 40.5,
        lug_to_lug_mm: 46.8,
        thickness_mm: 11.8,
        case_material: "Stainless Steel",
        crystal_material: "Domed Mineral",
        water_resistance: "30 m",
        strap_material: "Leather",
      }),
      "cache:1"
    );

    const suggestions = buildWatchSuggestions({
      query: "",
      catalogueWatches: [catalogueItem],
      cachedWatches: [
        {
          id: "1",
          querySlug: "orient-bambino-version-2-cream",
          brand: "Orient",
          modelName: "Bambino Version 2 Cream",
          reference: "FAC00009N0",
          watch: cachedWatch,
        },
      ],
    });

    expect(suggestions.catalogue).toHaveLength(1);
    expect(suggestions.verifiedCache).toHaveLength(1);
    // Ensure G-Shock DW-5600 and Orient Bambino V2 Cream don't duplicate inside Quick Lookup
    expect(
      suggestions.directory.some(
        (d) =>
          d.label.toLowerCase() === "g-shock dw-5600 classic square" ||
          d.label.toLowerCase() === "orient bambino version 2 cream"
      )
    ).toBe(false);

    const filtered = buildWatchSuggestions({
      query: "presage cocktail",
      catalogueWatches: [catalogueItem],
      cachedWatches: [],
    });
    expect(filtered.catalogue).toHaveLength(0);
    expect(filtered.directory.length).toBeGreaterThanOrEqual(2);
    expect(filtered.directory[0]?.label).toContain("Presage");
  });

  it("includes 30 complete verified pre-seeded watches and rejects incomplete cache entries", () => {
    expect(PRESEEDED_WATCHES.length).toBe(30);

    for (const modelQuery of [
      "HMT Janata",
      "HMT Kohinoor",
      "HMT Pilot",
      "HMT Tareeq",
      "Argos Apollo 3",
      "DWC Everest",
      "DWC Vayu",
      "DWC Havelock",
      "Titan Edge",
      "Casio F-91W",
      "Casio A158WA",
      "Casio Duro MDV-106",
      "G-Shock GA-2100",
      "Seiko 5 SRPD55",
      "Seiko 5 GMT SSK003",
      "Citizen Tsuyosa",
      "Orient Bambino",
      "Tissot PRX",
    ]) {
      const found = findPreseededWatch(modelQuery);
      expect(found, `Missing preseed for ${modelQuery}`).not.toBeNull();
      expect(isCompleteLiveSpecs(found!.extracted)).toBe(true);
      expect(found!.extracted.spec_score).toBeTypeOf("number");
      expect(found!.extracted.spec_score!).toBeGreaterThan(0);
    }

    // Reject broken cache rows missing movement, diameter, or spec_score
    expect(
      isCompleteLiveSpecs({
        movement_type: "Quartz",
        case_diameter_mm: null,
        spec_score: null,
      })
    ).toBe(false);
    expect(
      isCompleteLiveSpecs({
        movement_type: "Not available",
        case_diameter_mm: 36,
        spec_score: 50,
      })
    ).toBe(false);

    // Verify HMT Janata vs Argos Apollo 3 green-highlight outcomes
    const janata = findPreseededWatch("HMT Janata")!;
    const apollo = findPreseededWatch("Argos Apollo 3")!;
    const cmp = evaluateComparison(
      [janata.watch, apollo.watch],
      DEFAULT_SITE_SETTINGS.specoscore_weights
    );
    const rows = cmp.groups.flatMap((g) => g.rows);
    expect(rows.find((r) => r.key === "crystal_material")!.cells[1]?.isWinner).toBe(true);
    expect(rows.find((r) => r.key === "water_resistance")!.cells[1]?.isWinner).toBe(true);
    expect(rows.find((r) => r.key === "specoscore")!.cells[1]?.isWinner).toBe(true);
    // Dimensions stay strictly neutral
    expect(rows.find((r) => r.key === "case_diameter_mm")!.cells.every((c) => !c.isWinner)).toBe(true);
    expect(rows.find((r) => r.key === "lug_to_lug_mm")!.cells.every((c) => !c.isWinner)).toBe(true);
  });
});

describe("Expanded Catalogue, Brand Stories, Image Safety & Marketplace", () => {
  it("contains 24+ unique genuine wristwatches with zero duplicates or smartwatches", () => {
    expect(EXPANDED_WATCHES.length).toBeGreaterThanOrEqual(24);
    const slugs = new Set(EXPANDED_WATCHES.map((w) => w.slug));
    expect(slugs.size).toBe(EXPANDED_WATCHES.length);

    for (const w of EXPANDED_WATCHES) {
      expect(w.category).not.toBe("smart_hybrid");
      expect(w.specoscore?.computed_score).toBeTypeOf("number");
      expect(w.sources.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("includes accurate brand stories for all 14 requested Indian & global watchmakers", () => {
    for (const slug of [
      "hmt",
      "titan",
      "dwc",
      "argos",
      "bangalore-watch-company",
      "casio",
      "g-shock",
      "timex",
      "seiko",
      "citizen",
      "orient",
      "tissot",
      "omega",
      "rolex",
    ]) {
      const story = findBrandStory(slug);
      expect(story, `Missing brand story for ${slug}`).not.toBeNull();
      expect(story!.milestones.length).toBeGreaterThanOrEqual(2);
      expect(story!.iconicModels.length).toBeGreaterThanOrEqual(1);
    }
    expect(BRAND_STORIES.length).toBeGreaterThanOrEqual(14);
  });

  it("enforces marketplace authenticity, serial masking, pan-India 28 States + 8 UTs, and safe image URLs", () => {
    expect(INDIAN_STATES).toHaveLength(28);
    expect(INDIAN_UNION_TERRITORIES).toHaveLength(8);
    expect(INDIAN_REGIONS).toHaveLength(36);
    expect(INDIAN_REGIONS).toContain("Goa");
    expect(INDIAN_REGIONS).toContain("Ladakh");
    expect(INDIAN_REGIONS).toContain("Andaman & Nicobar Islands");
    expect(
      formatListingLocation({ state_ut: "Haryana", city: "Gurugram" })
    ).toBe("Gurugram, Haryana");
    expect(
      formatListingLocation({ state_ut: "Delhi NCR", city: "Delhi NCR" })
    ).toBe("Delhi NCR");

    expect(DEMO_MARKETPLACE_LISTINGS.length).toBeGreaterThanOrEqual(8);
    expect(checkMarketplaceAuthenticity("Rolex", "Submariner Replica", "AAA copy")).not.toBeNull();
    expect(checkMarketplaceAuthenticity("Apple", "Apple Watch Ultra 2", "Clean")).not.toBeNull();
    expect(checkMarketplaceAuthenticity("Seiko", "Presage SRPB41", "Mint with bill and box")).toBeNull();

    expect(maskSerialNumber("SK928172")).toBe("SK****172");
    expect(
      formatProvenanceSummary({ has_bill: true, has_box: true, has_papers: true })
    ).toBe("Bill + Box + Papers");
    expect(
      formatProvenanceSummary({ has_bill: false, has_box: false, has_papers: false })
    ).toBe("Watch Only");

    expect(
      isSafeWatchImageUrl("https://thumb.wikimedia.org/wikipedia/commons/watch.jpg")
    ).toBe(true);
    expect(
      isSafeWatchImageUrl("/watches/tissot-prx-powermatic-80.webp")
    ).toBe(true);
    expect(isSafeWatchImageUrl("https://www.shutterstock.com/watch.jpg")).toBe(
      false
    );
    expect(isSafeWatchImageUrl("http://insecure.example.com/watch.jpg")).toBe(
      false
    );
  });

  it("provides brand-accurate watch photography (no cross-brand mismatches) and store buy links for every watch", () => {
    expect(Object.keys(LOCAL_WATCH_IMAGES).length).toBeGreaterThanOrEqual(35);

    for (const w of EXPANDED_WATCHES) {
      const url = w.images[0]?.public_url ?? "";
      if (url) {
        expect(isMismatchedLocalBrandPhoto(url, w.brand.name), `Cross-brand photo mismatch on ${w.slug}: ${url}`).toBe(false);
        expect(url.endsWith(".svg")).toBe(false);
      }

      const offers = buildIndianAffiliateOffersForWatch(w);
      expect(offers.length).toBeGreaterThanOrEqual(3);
      expect(offers.some((o) => o.href.includes("amazon.in"))).toBe(true);
      expect(offers.some((o) => o.href.includes("flipkart.com"))).toBe(true);

      const taggedOffers = buildIndianAffiliateOffersForWatch(w, {
        amazonTag: "watchospec-21",
        flipkartId: "watchospec",
      });
      expect(taggedOffers.some((o) => o.href.includes("amazon.in") && o.href.includes("tag=watchospec-21"))).toBe(true);
      expect(taggedOffers.some((o) => o.href.includes("flipkart.com") && o.href.includes("affid=watchospec"))).toBe(true);

      const primaryBuy = getPrimaryBuyLinkForWatch(w);
      expect(primaryBuy.href.startsWith("https://")).toBe(true);
    }

    expect(isMismatchedLocalBrandPhoto("/watches/casio-duro-mdv-106.webp", "Rolex")).toBe(true);
    expect(isMismatchedLocalBrandPhoto("/watches/casio-duro-mdv-106.webp", "Casio")).toBe(false);
    // Unverified/mismatched luxury photos must be purged so studio placeholder renders
    expect(getVerifiedBrandModelWatchImage("rolex-submariner-124060", "Rolex", "Submariner 124060")).toBeNull();
    expect(getVerifiedBrandModelWatchImage("rolex-cosmograph-daytona-126500ln", "Rolex", "Daytona 126500LN")).toBeNull();
    expect(getVerifiedBrandModelWatchImage("zenith-chronomaster-sport-41", "Zenith", "Chronomaster Sport")).toBeNull();
    expect(getVerifiedBrandModelWatchImage("patek-philippe-calatrava", "Patek Philippe", "Calatrava 6119R")).toBeNull();
    expect(getVerifiedBrandModelWatchImage("longines-spirit-zulu-time-39", "Longines", "Spirit Zulu Time 39")).toBeNull();
    expect(getVerifiedBrandModelWatchImage("rolex-sky-dweller", "Rolex", "Sky-Dweller")).toBeNull();
    expect(getVerifiedBrandModelWatchImage("tissot-prx-powermatic-80", "Tissot", "PRX Powermatic 80")).toBe(
      "/watches/tissot-prx-powermatic-80.webp"
    );

    // Unverified external or studio category URLs are blocked unless marked is_verified=true
    expect(isVerifiedWatchImageUrl("https://thumb.wikimedia.org/random.jpg", "Seiko", undefined)).toBe(false);
    expect(isVerifiedWatchImageUrl("/watches/studio/diver.webp", "Seiko", true)).toBe(false);
    expect(isVerifiedWatchImageUrl("/watches/rolex-submariner-124060.jpg", "Rolex", true)).toBe(false);
    expect(isVerifiedWatchImageUrl("/watches/tissot-prx-powermatic-80.webp", "Tissot", undefined)).toBe(true);
    expect(isVerifiedWatchImageUrl("https://cdn.example.com/owner-verified.png", "Rolex", true)).toBe(true);

    for (const p of PRESEEDED_WATCHES) {
      if (p.extracted.image_url) {
        expect(
          isVerifiedWatchImageUrl(p.extracted.image_url, p.extracted.brand),
          `Expected verified local photo for ${p.querySlug}`
        ).toBe(true);
      }
    }

    for (const fb of FALLBACK_WATCHES) {
      if (fb.images.length > 0) {
        expect(
          isVerifiedWatchImageUrl(fb.images[0]!.public_url, fb.brand.name, fb.images[0]!.is_verified)
        ).toBe(true);
      }
    }

    for (const item of DEMO_MARKETPLACE_LISTINGS) {
      if (item.image_url) {
        expect(isVerifiedWatchImageUrl(item.image_url, item.brand)).toBe(true);
      }
    }

    expect(getLocalWatchImageBySlug("tissot-prx-powermatic-80")).toBe(
      "/watches/tissot-prx-powermatic-80.webp"
    );
    expect(getBrandFallbackWatchImage("Seiko", "Alpinist SPB121")).toBeNull();
    expect(getBrandFallbackWatchImage("Tissot", "PRX Powermatic 80")).toBe(
      "/watches/tissot-prx-powermatic-80.webp"
    );
    // Random category fallback images are disabled so typographic studio frame renders
    expect(getCategoryStudioFallbackImage("diver", "automatic")).toBeNull();
    expect(getCategoryStudioFallbackImage("chronograph", "automatic")).toBeNull();
    expect(getCategoryStudioFallbackImage("everyday", "digital")).toBeNull();
    expect(getCategoryStudioFallbackImage("dress", "manual")).toBeNull();

    const sortedDefault = filterAndSortWatches(EXPANDED_WATCHES, {
      sort: "popularity",
    });
    expect(hasVerifiedWatchPhoto(sortedDefault[0]!)).toBe(true);
    const firstUnverifiedIdx = sortedDefault.findIndex(
      (w) => !hasVerifiedWatchPhoto(w)
    );
    const lastVerifiedIdx = sortedDefault.findLastIndex((w) =>
      hasVerifiedWatchPhoto(w)
    );
    if (firstUnverifiedIdx !== -1 && lastVerifiedIdx !== -1) {
      expect(lastVerifiedIdx).toBeLessThan(firstUnverifiedIdx);
    }

    const verifiedOnlyList = filterAndSortWatches(EXPANDED_WATCHES, {
      verifiedOnly: true,
      sort: "popularity",
    });
    expect(verifiedOnlyList.length).toBeGreaterThan(0);
    expect(verifiedOnlyList.length).toBeLessThan(EXPANDED_WATCHES.length);
    expect(verifiedOnlyList.every((w) => hasVerifiedWatchPhoto(w))).toBe(true);

    // Search without verifiedOnly searches the full catalogue including placeholder-only watches
    const submarinerSearch = filterAndSortWatches(EXPANDED_WATCHES, {
      q: "Submariner",
    });
    expect(submarinerSearch.length).toBeGreaterThanOrEqual(1);
  });

  it("supports 9 curated Google Fonts, 5 presets, Theme Studio schema, and global CSS var injection", () => {
    expect(CURATED_HOROLOGY_FONTS).toHaveLength(9);
    expect(Object.keys(THEME_STUDIO_PRESETS)).toEqual([
      "Classic Horology",
      "Independence Day",
      "Republic Day",
      "Diwali Fest",
      "Year-End Watch Sale",
    ]);

    const diwaliStudio = {
      ...DEFAULT_THEME_STUDIO,
      ...THEME_STUDIO_PRESETS["Diwali Fest"],
      page_wallpaper_url: "/uploads/test-diwali.jpg",
    };

    const css = buildThemeStudioCssRules(diwaliStudio);
    expect(css).toContain("--font-heading:");
    expect(css).toContain("--font-banner:");
    expect(css).toContain("--font-body:");
    expect(css).toContain("--font-mono:");
    expect(css).toContain(":root:not(.dark)");
    expect(css).toContain("html.dark");
    expect(css).toContain("--bg-primary: #101815");
    expect(css).toContain("--bg-surface: #1A2622");
    expect(css).toContain("--header-bg: #101815");
    expect(css).toContain("--watch-stage-bg: #1A2622");
    expect(css).toContain("--heading-color: #2B1114");
    expect(css).toContain("--body-color: #231915");
    expect(css).toContain("--muted-color: #6B574C");
    expect(css).toContain("--banner-title-color: #FFF7E8");
    expect(css).toContain("--banner-subtitle-color: #F3DEC0");
    expect(css).toContain("--button-text-color: #FFF7E8");
    expect(css).toContain("--badge-text-color: #7D1A23");
    expect(css).toContain("/uploads/test-diwali.jpg");

    const validated = siteSettingsSchema.safeParse({
      contact_gmail: "somkhandai09@gmail.com",
      footer_tagline: "Know Your Watch. Compare Smarter. Buy Better.",
      social_links: { instagram: "", youtube: "", x: "" },
      festival_banner_enabled: true,
      festival_banner_headline: "Diwali Fest",
      festival_banner_subtext: "Festive watches",
      festival_banner_image_url: "/uploads/hero.jpg",
      festival_banner_link: "/deals",
      festival_banner_overlay_opacity: 60,
      festival_accent_color: "#B88424",
      amazon_affiliate_tag: "watchospec-21",
      flipkart_affiliate_tag: "watchospec",
      pro_mode_price_inr: 49,
      theme_studio: diwaliStudio,
    });
    expect(validated.success).toBe(true);
  });
});
