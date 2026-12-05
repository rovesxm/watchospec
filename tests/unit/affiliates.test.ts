import { describe, expect, it } from "vitest";
import {
  applyAffiliateTag,
  computeDiscountPercent,
  filterAffiliateDeals,
  hasDuplicateAffiliateProduct,
  resolveOutboundAffiliateUrl,
} from "@/lib/domain/affiliates";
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
