import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EXPANDED_WATCHES } from "@/data/expandedCatalogue";
import { filterAndSortWatches } from "@/lib/domain/catalogue";
import {
  cmToInches,
  computeWristFitSummary,
  evaluateWatchWristFit,
  findAlternativeFitWatches,
  inchesToCm,
  recommendDialAndStrap,
} from "@/lib/domain/pro-fit";
import {
  checkRateLimit,
  createRateLimitHeaders,
  getClientIp,
} from "@/lib/security/rate-limit";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { siteSettingsSchema } from "@/lib/validation/settings";
import { DEFAULT_SITE_SETTINGS } from "@/types/database";

describe("Phase 6 Pro Fit & Dial Matcher", () => {
  it("converts between cm and inches accurately and computes flat wrist span", () => {
    expect(cmToInches(16.5)).toBeCloseTo(6.5, 1);
    expect(inchesToCm(6.5)).toBeCloseTo(16.5, 1);

    const slender = computeWristFitSummary(14.0);
    const broad = computeWristFitSummary(19.0);
    expect(slender.wristSpanMm).toBeLessThan(broad.wristSpanMm);
    expect(slender.maxComfortLugToLugMm).toBeLessThan(broad.maxComfortLugToLugMm);
  });

  it("evaluates all four Horological wrist-fit verdicts", () => {
    const hmtJanata = EXPANDED_WATCHES.find(
      (w) => w.slug === "hmt-janata-mechanical"
    )!;
    const tissotPrx = EXPANDED_WATCHES.find(
      (w) => w.slug === "tissot-prx-powermatic-80"
    )!;
    const seikoTurtle = EXPANDED_WATCHES.find(
      (w) => w.slug === "g-shock-ga-2100-casioak"
    )!;

    // 35mm / 42mm L2L Janata on 7.5" (19.0cm) wrist => Compact Vintage Fit
    expect(evaluateWatchWristFit(hmtJanata, 19.0).verdict).toBe(
      "Compact Vintage Fit"
    );

    // 40mm / 44.6mm L2L PRX on 6.5" (16.5cm, ~51.2mm span -> ~87%) => Ideal Everyday Fit
    expect(evaluateWatchWristFit(tissotPrx, 16.5).verdict).toBe(
      "Ideal Everyday Fit"
    );

    // 45.4mm / 48.5mm L2L GA-2100 on 5.5" (14.0cm, ~43.4mm span -> ~112%) => May Overhang Smaller Wrists
    expect(evaluateWatchWristFit(seikoTurtle, 14.0).verdict).toBe(
      "May Overhang Smaller Wrists"
    );

    // Custom 46.8mm L2L on ~16.1cm (~49.9mm span -> ~94%) => Bold Statement Fit
    const boldEval = evaluateWatchWristFit(
      {
        name: "Bold Field 42",
        case_diameter_mm: 41.5,
        lug_to_lug_mm: 46.8,
        case_thickness_mm: 12,
      },
      16.1
    );
    expect(boldEval.verdict).toBe("Bold Statement Fit");
  });

  it("returns alternative catalogue watches ordered cleanly for the selected wrist", () => {
    const recs = findAlternativeFitWatches(
      EXPANDED_WATCHES,
      15.2,
      "g-shock-ga-2100-casioak",
      4
    );
    expect(recs.length).toBe(4);
    expect(recs.every((r) => r.watch.slug !== "g-shock-ga-2100-casioak")).toBe(
      true
    );
  });

  it("matches skin undertones and occasions with dial colors, strap filters, and Pro notes", () => {
    const wheatishFestive = recommendDialAndStrap(
      "wheatish_warm",
      "ethnic_festive"
    );
    expect(wheatishFestive.dials.length).toBeGreaterThanOrEqual(2);
    expect(wheatishFestive.straps.length).toBeGreaterThanOrEqual(2);
    expect(wheatishFestive.primaryCatalogueHref).toContain("/watches");
    expect(wheatishFestive.proStylingNote.length).toBeGreaterThan(30);

    // Dial color query filter works inside filterAndSortWatches
    const blueWatches = filterAndSortWatches(EXPANDED_WATCHES, { q: "Blue" });
    expect(blueWatches.length).toBeGreaterThanOrEqual(3);
  });
});

describe("Phase 6 SEO, Sitemap, Robots & Rate Limiting", () => {
  it("builds sitemap including /pro-fit and watch detail pages, and robots disallows /owner and /api", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/pro-fit"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/compare"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/deals"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/guides"))).toBe(true);
    expect(
      urls.some((u) => u.endsWith("/guides/best-watches-under-5000-india"))
    ).toBe(true);
    expect(
      urls.some((u) => u.endsWith("/guides/best-watches-under-10000-india"))
    ).toBe(true);
    expect(
      urls.some((u) => u.endsWith("/guides/casio-duro-mdv-106-india-guide"))
    ).toBe(true);
    expect(
      urls.some((u) => u.endsWith("/guides/argos-watches-india-guide"))
    ).toBe(true);
    expect(urls.some((u) => u.endsWith("/marketplace"))).toBe(false);
    expect(urls.some((u) => u.endsWith("/reviews"))).toBe(false);
    expect(urls.some((u) => u.includes("?"))).toBe(false);
    expect(urls.some((u) => u.endsWith("/login"))).toBe(false);
    expect(urls.some((u) => u.includes("/watches/tissot-prx-powermatic-80"))).toBe(
      true
    );

    const robotsConfig = robots();
    const rules = Array.isArray(robotsConfig.rules)
      ? robotsConfig.rules[0]!
      : robotsConfig.rules;
    expect(rules.allow).toContain("/");
    expect(rules.allow).toContain("/api/og/");
    expect(rules.disallow).toContain("/owner");
    expect(rules.disallow).toContain("/api/");
    expect(robotsConfig.sitemap).toBe("https://watchospec.vercel.app/sitemap.xml");
    expect(urls.every((u) => u.startsWith("https://watchospec.vercel.app"))).toBe(
      true
    );
  });

  it("enforces IP rate limiting with friendly headers after 20 requests/minute", () => {
    const req = new Request("http://localhost:3000/api/compare-live", {
      headers: { "x-forwarded-for": "203.0.113.42, 10.0.0.1" },
    });
    const ip = getClientIp(req);
    expect(ip).toBe("203.0.113.42");

    const key = `test-limit-${Date.now()}`;
    for (let i = 0; i < 20; i += 1) {
      const res = checkRateLimit(key, 20, 60_000);
      expect(res.allowed).toBe(true);
    }
    const blocked = checkRateLimit(key, 20, 60_000);
    expect(blocked.allowed).toBe(false);
    const headers = createRateLimitHeaders(blocked, 20);
    expect(headers["X-RateLimit-Limit"]).toBe("20");
    expect(headers["X-RateLimit-Remaining"]).toBe("0");
    expect(Number(headers["Retry-After"])).toBeGreaterThanOrEqual(1);
  });

  it("validates vercel.json Mumbai (bom1) config and pro_mode_free_preview settings", () => {
    const vercelConfig = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "vercel.json"), "utf8")
    ) as {
      regions?: string[];
      headers?: Array<{
        source: string;
        headers: Array<{ key: string; value: string }>;
      }>;
    };
    expect(vercelConfig.regions).toEqual(["bom1"]);
    const globalHeaders =
      vercelConfig.headers?.find((h) => h.source === "/(.*)")?.headers ?? [];
    expect(globalHeaders.some((h) => h.key === "X-Frame-Options")).toBe(true);
    expect(globalHeaders.some((h) => h.key === "X-Content-Type-Options")).toBe(
      true
    );
    expect(globalHeaders.some((h) => h.key === "Referrer-Policy")).toBe(true);

    const parsedSettings = siteSettingsSchema.safeParse({
      ...DEFAULT_SITE_SETTINGS,
      pro_mode_free_preview: true,
    });
    expect(parsedSettings.success).toBe(true);
  });
});
