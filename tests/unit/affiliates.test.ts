import { describe, expect, it } from "vitest";
import {
  applyAffiliateTag,
  buildStoreLinks,
  computeDiscountPercent,
  filterAffiliateDeals,
  hasDuplicateAffiliateProduct,
  resolveOutboundAffiliateUrl,
} from "@/lib/domain/affiliates";
import { appendEnvStoreTag, buildAmazonIndiaUrl } from "@/lib/store-links";
import { BRAND_STORIES, findBrandStory } from "@/data/brandStories";
import { EXPANDED_WATCHES } from "@/data/expandedCatalogue";
import { FALLBACK_AFFILIATE_PRODUCTS } from "@/lib/data/affiliates";
import { affiliateProductSchema } from "@/lib/validation/affiliates";
import { siteSettingsSchema } from "@/lib/validation/settings";

describe("Amazon India & Flipkart affiliate tag builder", () => {
  it("appends and replaces Amazon ?tag= while keeping existing query params", () => {
    const first = applyAffiliateTag(
      "https://www.amazon.in/dp/B07XYZ?psc=1",
      "amazon_in",
      "watchospec-21"
    );
    expect(first).toContain("psc=1");
    expect(first).toContain("tag=watchospec-21");

    const replaced = applyAffiliateTag(first, "amazon_in", "newtag-21");
    expect(replaced).toContain("tag=newtag-21");
    expect(replaced).not.toContain("watchospec-21");
  });

  it("appends Flipkart ?affid= cleanly", () => {
    const fk = applyAffiliateTag(
      "https://www.flipkart.com/g-shock-dw-5600/p/itm123",
      "flipkart",
      "watchospecfk"
    );
    expect(fk).toContain("affid=watchospecfk");
  });

  it("rejects non-HTTP(S) schemes", () => {
    expect(() =>
      applyAffiliateTag("javascript:alert(1)", "amazon_in", "x")
    ).toThrow();
  });

  it("prefers direct single-product URL over search fallback and falls back only when unset", () => {
    const directRes = resolveOutboundAffiliateUrl({
      direct_product_url: "https://www.amazon.in/dp/B07XYZ1234",
      affiliate_url: "https://www.amazon.in/s?k=Seiko+5+Sports",
      retailer: "amazon_in",
      affiliate_tag_applied: "watchospec-21",
    });
    expect(directRes.isDirect).toBe(true);
    expect(directRes.url).toBe(
      "https://www.amazon.in/dp/B07XYZ1234?tag=watchospec-21"
    );

    const fallbackRes = resolveOutboundAffiliateUrl({
      direct_product_url: null,
      affiliate_url: "https://www.flipkart.com/search?q=G-Shock+DW-5600E",
      retailer: "flipkart",
      affiliate_tag_applied: "watchospec",
    });
    expect(fallbackRes.isDirect).toBe(false);
    expect(fallbackRes.url).toBe(
      "https://www.flipkart.com/search?q=G-Shock+DW-5600E&affid=watchospec"
    );
  });
});

describe("Discount percentage & duplicate guards (B6)", () => {
  it("computes discount % only when both price and higher original price exist", () => {
    expect(computeDiscountPercent(22500, 25000)).toBe(10);
    expect(computeDiscountPercent(15995, null)).toBeNull();
    expect(computeDiscountPercent(25000, 22000)).toBeNull();
    expect(computeDiscountPercent(null, 25000)).toBeNull();
  });

  it("prevents duplicate (watch_id, retailer) products while allowing different retailers", () => {
    const existing = [
      { id: "1", watch_id: "w1", retailer: "amazon_in" as const },
    ];
    expect(hasDuplicateAffiliateProduct(existing, "w1", "amazon_in")).toBe(true);
    expect(hasDuplicateAffiliateProduct(existing, "w1", "amazon_in", "1")).toBe(
      false
    );
    expect(hasDuplicateAffiliateProduct(existing, "w1", "flipkart")).toBe(
      false
    );
  });
});

describe("Deals filtering & Zod validation", () => {
  it("filters deals by retailer, max budget, and onlyDeals flag", () => {
    const flipkartUnder10k = filterAffiliateDeals(FALLBACK_AFFILIATE_PRODUCTS, {
      retailer: "flipkart",
      maxBudget: 10000,
      onlyDeals: true,
    });
    expect(flipkartUnder10k).toHaveLength(1);
    expect(flipkartUnder10k[0]?.watch.slug).toBe("g-shock-dw-5600");
  });

  it("validates affiliate product payload via Zod", () => {
    const valid = affiliateProductSchema.safeParse({
      watch_id: "00000000-0000-4000-8000-000000000203",
      retailer: "amazon_in",
      affiliate_url: "https://www.amazon.in/dp/B001",
      price_inr: 22500,
      original_price_inr: 25000,
      price_as_of: "2026-12-04",
      availability: "in_stock",
      is_deal: true,
      is_featured: false,
    });
    expect(valid.success).toBe(true);
  });

  it("validates siteSettingsSchema with local /images/... paths, internal /deals link, and https:// URLs", () => {
    const base = {
      contact_gmail: "somkhandai09@gmail.com",
      footer_tagline: "Know Your Watch. Compare Smarter. Buy Better.",
      social_links: { instagram: "", youtube: "", x: "" },
      festival_banner_enabled: true,
      festival_banner_headline: "Republic Day Watch Edit",
      festival_banner_subtext: "Verified INR deals",
      festival_banner_image_url: "/images/festival-wallpaper.svg",
      festival_banner_link: "/deals",
      festival_banner_overlay_opacity: 60,
      festival_accent_color: "#A8864A",
      amazon_affiliate_tag: "watchospec-21",
      flipkart_affiliate_tag: "watchospec",
      pro_mode_price_inr: 49,
    };
    expect(siteSettingsSchema.safeParse(base).success).toBe(true);
    expect(
      siteSettingsSchema.safeParse({
        ...base,
        festival_banner_image_url: "https://images.unsplash.com/photo-1.jpg",
        festival_banner_link: "https://watchospec.in/deals",
      }).success
    ).toBe(true);
    expect(
      siteSettingsSchema.safeParse({
        ...base,
        festival_banner_image_url: "javascript:alert(1)",
      }).success
    ).toBe(false);
    expect(
      siteSettingsSchema.safeParse({
        ...base,
        festival_banner_link: "//evil.com",
      }).success
    ).toBe(false);
  });
});

describe("buildStoreLinks & A-Z Catalogue Integrity", () => {
  it("generates exact-model Amazon and Flipkart search URLs with tags when custom URLs are unset", () => {
    const watch = EXPANDED_WATCHES[0]!;
    const links = buildStoreLinks(watch, {
      amazonTag: "custom-21",
      flipkartId: "customfk",
    });
    expect(links.amazon.label).toBe("Amazon");
    expect(links.amazon.fullLabel).toBe("Buy on Amazon");
    expect(links.amazon.isDirect).toBe(false);
    expect(links.amazon.href).toContain("https://www.amazon.in/s?k=");
    expect(links.amazon.href).toContain("tag=custom-21");

    expect(links.flipkart.label).toBe("Flipkart");
    expect(links.flipkart.fullLabel).toBe("Buy on Flipkart");
    expect(links.flipkart.isDirect).toBe(false);
    expect(links.flipkart.href).toContain("https://www.flipkart.com/search?q=");
    expect(links.flipkart.href).toContain("affid=customfk");
  });

  it("uses custom amazon_url and flipkart_url when set and appends configured tracking tags", () => {
    const watch = {
      ...EXPANDED_WATCHES[0]!,
      amazon_url: "https://www.amazon.in/dp/B0BG5Q74GZ?psc=1",
      flipkart_url: "https://www.flipkart.com/seiko-5/p/itm999",
    };
    const links = buildStoreLinks(watch, {
      amazonTag: "watchospec-21",
      flipkartId: "watchospec",
    });
    expect(links.amazon.isDirect).toBe(true);
    expect(links.amazon.href).toBe(
      "https://www.amazon.in/dp/B0BG5Q74GZ?psc=1&tag=watchospec-21"
    );
    expect(links.flipkart.isDirect).toBe(true);
    expect(links.flipkart.href).toBe(
      "https://www.flipkart.com/seiko-5/p/itm999?affid=watchospec"
    );
  });

  it("builds direct Amazon India /dp/<ASIN> URL with tag when amazon_asin is present without custom amazon_url", () => {
    const watch = {
      ...EXPANDED_WATCHES[0]!,
      amazon_asin: "b0bg5q74gz",
      amazon_url: null,
    };
    const links = buildStoreLinks(watch, { amazonTag: "watchospec-21" });
    expect(links.amazon.isDirect).toBe(true);
    expect(links.amazon.href).toBe(
      "https://www.amazon.in/dp/B0BG5Q74GZ?tag=watchospec-21"
    );
  });

  it("covers A-Z watch brands from Alba to Zodiac with Hublot and Rolex heritage", () => {
    expect(BRAND_STORIES[0]?.name).toBe("Alba");
    expect(BRAND_STORIES[BRAND_STORIES.length - 1]?.name).toBe("Zodiac");
    expect(BRAND_STORIES.length).toBeGreaterThanOrEqual(52);

    const hublot = findBrandStory("hublot");
    expect(hublot?.foundingYear).toBe(1980);
    expect(hublot?.summary).toContain("Carlo Crocco");
    expect(hublot?.summary).toContain("Jean-Claude Biver");

    const rolex = findBrandStory("Rolex");
    expect(rolex?.foundingYear).toBe(1905);
    expect(rolex?.summary).toContain("Hans Wilsdorf");
    expect(rolex?.summary).toContain("Oyster");

    const watchBrandSlugs = new Set(EXPANDED_WATCHES.map((w) => w.brand.slug));
    for (const story of BRAND_STORIES) {
      expect(watchBrandSlugs.has(story.slug)).toBe(true);
    }
  });

  it("appends Amazon watchospec-21 default (or env tag=) and Flipkart env affid=", () => {
    const prevAmz = process.env.NEXT_PUBLIC_AMAZON_TAG;
    const prevFk = process.env.NEXT_PUBLIC_FLIPKART_TAG;
    try {
      delete process.env.NEXT_PUBLIC_AMAZON_TAG;
      delete process.env.NEXT_PUBLIC_FLIPKART_TAG;

      expect(appendEnvStoreTag("https://www.amazon.in/dp/B0BG5Q74GZ", "amazon")).toBe(
        "https://www.amazon.in/dp/B0BG5Q74GZ?tag=watchospec-21"
      );
      expect(
        buildAmazonIndiaUrl({
          amazonAsin: "b0bg5q74gz",
          query: "Seiko SRPD55",
        })
      ).toEqual({
        href: "https://www.amazon.in/dp/B0BG5Q74GZ?tag=watchospec-21",
        isDirect: true,
      });
      expect(
        buildAmazonIndiaUrl({
          query: "Rolex Submariner 124060",
        })
      ).toEqual({
        href: "https://www.amazon.in/s?k=Rolex+Submariner+124060&tag=watchospec-21",
        isDirect: false,
      });
      const defaultLinks = buildStoreLinks({
        ...EXPANDED_WATCHES[0]!,
        amazon_asin: null,
        amazon_url: null,
      });
      expect(defaultLinks.amazon.href).toContain("tag=watchospec-21");
      expect(defaultLinks.amazon.isDirect).toBe(false);

      const directAsinLinks = buildStoreLinks({
        ...EXPANDED_WATCHES[0]!,
        amazon_asin: "B0BG5Q74GZ",
        amazon_url: null,
      });
      expect(directAsinLinks.amazon.href).toBe(
        "https://www.amazon.in/dp/B0BG5Q74GZ?tag=watchospec-21"
      );
      expect(directAsinLinks.amazon.isDirect).toBe(true);
      expect(appendEnvStoreTag("https://www.flipkart.com/seiko/p/itm1", "flipkart")).toBe(
        "https://www.flipkart.com/seiko/p/itm1"
      );

      process.env.NEXT_PUBLIC_AMAZON_TAG = "watcho-21";
      process.env.NEXT_PUBLIC_FLIPKART_TAG = "watchofk";

      expect(appendEnvStoreTag("https://www.amazon.in/dp/B0BG5Q74GZ", "amazon")).toBe(
        "https://www.amazon.in/dp/B0BG5Q74GZ?tag=watcho-21"
      );
      expect(appendEnvStoreTag("https://www.flipkart.com/seiko/p/itm1", "flipkart")).toBe(
        "https://www.flipkart.com/seiko/p/itm1?affid=watchofk"
      );
    } finally {
      if (prevAmz === undefined) delete process.env.NEXT_PUBLIC_AMAZON_TAG;
      else process.env.NEXT_PUBLIC_AMAZON_TAG = prevAmz;
      if (prevFk === undefined) delete process.env.NEXT_PUBLIC_FLIPKART_TAG;
      else process.env.NEXT_PUBLIC_FLIPKART_TAG = prevFk;
    }
  });

  it("populates only verified direct Amazon.in /dp/ links with watchospec-21 and leaves unconfirmed watches as clean search fallbacks", async () => {
    const worldWatches = (await import("@/data/worldWatches.json")).default as Array<{
      slug: string;
      amazon_asin: string | null;
      amazon_url: string | null;
      flipkart_url: string | null;
    }>;

    const withAmazonUrl = worldWatches.filter((w) => w.amazon_url !== null);
    expect(withAmazonUrl.length).toBeGreaterThanOrEqual(2);
    for (const row of withAmazonUrl) {
      expect(row.amazon_url).toMatch(
        /^https:\/\/www\.amazon\.in\/dp\/B0[A-Z0-9]{8}\?tag=watchospec-21$/
      );
      expect(row.amazon_asin).toMatch(/^B0[A-Z0-9]{8}$/);
    }

    for (const row of worldWatches) {
      if (row.flipkart_url) {
        expect(row.flipkart_url).not.toContain("affid=");
        expect(row.flipkart_url).not.toContain("tag=");
      }
    }

    const a158 = EXPANDED_WATCHES.find((w) => w.slug === "casio-a158wa-vintage");
    expect(a158).toBeDefined();
    const a158Links = buildStoreLinks(a158!);
    expect(a158Links.amazon.href).toBe(
      "https://www.amazon.in/dp/B000GAYQJ0?tag=watchospec-21"
    );
    expect(a158Links.amazon.isDirect).toBe(true);
    expect(a158Links.flipkart.href).not.toContain("affid=");

    const casioak = EXPANDED_WATCHES.find((w) => w.slug === "g-shock-ga-2100-casioak");
    expect(casioak).toBeDefined();
    const casioakLinks = buildStoreLinks(casioak!);
    expect(casioakLinks.amazon.href).toBe(
      "https://www.amazon.in/dp/B07YCTCMFK?tag=watchospec-21"
    );
    expect(casioakLinks.amazon.isDirect).toBe(true);

    const unconfirmed = EXPANDED_WATCHES.find((w) => w.slug === "rolex-submariner-124060");
    expect(unconfirmed).toBeDefined();
    const fallbackLinks = buildStoreLinks(unconfirmed!);
    expect(fallbackLinks.amazon.isDirect).toBe(false);
    expect(fallbackLinks.amazon.href).toMatch(
      /^https:\/\/www\.amazon\.in\/s\?k=.*&tag=watchospec-21$/
    );
  });
});
