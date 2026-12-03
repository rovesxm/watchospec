import { describe, expect, it } from "vitest";
import {
  deriveContrastSafeAccent,
  evaluateAccentContrast,
  getContrastRatio,
} from "@/lib/domain/contrast";
import {
  formatIndianDate,
  formatINR,
  formatSpecValue,
} from "@/lib/domain/format";
import { siteSettingsSchema } from "@/lib/validation/settings";

describe("contrast & theme checks", () => {
  it("validates high-contrast colors on light ivory and dark charcoal", () => {
    const deepGreen = evaluateAccentContrast("#16302B");
    expect(deepGreen.valid).toBe(true);
    if (deepGreen.valid) {
      expect(deepGreen.passesLightTextAA).toBe(true);
    }
  });

  it("flags low-contrast pastel yellow for festival banner rejection", () => {
    const pale = evaluateAccentContrast("#F2E8A0");
    expect(pale.valid).toBe(true);
    if (pale.valid) {
      expect(pale.passesUiAA).toBe(false);
    }
  });

  it("derives contrast-safe light and dark text variants >= 4.5:1", () => {
    const derived = deriveContrastSafeAccent("#A8864A");
    expect(derived).not.toBeNull();
    if (derived) {
      expect(getContrastRatio(derived.lightText, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(derived.darkText, "#101214")).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("Indian formatting helpers", () => {
  it("formats INR with en-IN grouping", () => {
    expect(formatINR(124999)).toBe("₹1,24,999");
    expect(formatINR(null)).toBe("Not available");
  });

  it("returns 'Not available' for missing spec values", () => {
    expect(formatSpecValue(null)).toBe("Not available");
    expect(formatSpecValue("")).toBe("Not available");
    expect(formatSpecValue(40, " mm")).toBe("40 mm");
  });

  it("formats dates safely", () => {
    expect(formatIndianDate(null)).toBe("Not available");
    expect(formatIndianDate("2026-12-04T00:00:00Z")).toContain("2026");
  });
});

describe("siteSettingsSchema validation", () => {
  it("rejects low-contrast festival accent color", () => {
    const parsed = siteSettingsSchema.safeParse({
      contact_gmail: "somkhandai09@gmail.com",
      footer_tagline: "Know Your Watch. Compare Smarter. Buy Better.",
      social_links: { instagram: "", youtube: "", x: "" },
      festival_banner_enabled: true,
      festival_banner_headline: "Festive Guide",
      festival_banner_link: "",
      festival_accent_color: "#F5F2EB",
      pro_mode_price_inr: 49,
    });
    expect(parsed.success).toBe(false);
  });

  it("accepts valid aged brass / midnight green accent color, wallpaper/overlay, tags, normalizes Gmail, and accepts Pro Mode ₹49 price", () => {
    const parsed = siteSettingsSchema.safeParse({
      contact_gmail: "  Somkhandai09@GMAIL.com ",
      footer_tagline: "Know Your Watch. Compare Smarter. Buy Better.",
      social_links: { instagram: "", youtube: "", x: "" },
      festival_banner_enabled: true,
      festival_banner_headline: "Independence Day Sale",
      festival_banner_subtext: "Verified INR deals",
      festival_banner_image_url: "/images/festival-wallpaper.svg",
      festival_banner_link: "",
      festival_banner_overlay_opacity: 65,
      festival_accent_color: "#A8864A",
      amazon_affiliate_tag: "watchospec-21",
      flipkart_affiliate_tag: "watchospec",
      pro_mode_price_inr: 49,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.contact_gmail).toBe("somkhandai09@gmail.com");
      expect(parsed.data.festival_banner_overlay_opacity).toBe(65);
    }
  });

  it("rejects negative Pro Mode price", () => {
    const parsed = siteSettingsSchema.safeParse({
      contact_gmail: "somkhandai09@gmail.com",
      footer_tagline: "Know Your Watch. Compare Smarter. Buy Better.",
      social_links: { instagram: "", youtube: "", x: "" },
      festival_banner_enabled: false,
      festival_banner_headline: "",
      festival_banner_link: "",
      festival_accent_color: "#A8864A",
      pro_mode_price_inr: -10,
    });
    expect(parsed.success).toBe(false);
  });
});
