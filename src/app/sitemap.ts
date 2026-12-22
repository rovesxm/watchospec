import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import {
  getPublishedBrands,
  getPublishedWatches,
} from "@/lib/data/catalogue";
import {
  getAllPublishedAwards,
  getLatestPublicReviews,
} from "@/lib/data/editorial";
import { getMarketplaceListings } from "@/lib/data/marketplace";
import { WATCH_GUIDES } from "@/lib/data/guides";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const [
    { watches },
    { brands },
    { reviews },
    { awards, source: awardsSource },
    { listings: marketplaceListings },
  ] = await Promise.all([
    getPublishedWatches(),
    getPublishedBrands(),
    getLatestPublicReviews(),
    getAllPublishedAwards(),
    getMarketplaceListings(),
  ]);

  const staticRoutes = [
    "",
    "/watches",
    "/compare",
    "/specoscore",
    ...(reviews.length > 0 ? ["/reviews"] : []),
    "/deals",
    "/guides",
    ...WATCH_GUIDES.map((g) => g.href),
    ...(marketplaceListings.some((l) => !l.is_demo) ? ["/marketplace"] : []),
    "/brands",
    ...(awards.length > 0 && awardsSource === "supabase" ? ["/awards"] : []),
    "/pro-fit",
    "/about",
    "/contact",
    "/privacy",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date("2026-12-12T00:00:00.000Z"),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.7,
  }));

  for (const b of brands) {
    entries.push({
      url: `${baseUrl}/brands/${b.slug}`,
      lastModified: new Date(b.updated_at),
      changeFrequency: "weekly",
      priority: 0.65,
    });
  }

  // Index featured & verified models first alongside top popular models
  const featuredWatches = watches.slice(0, 2500);
  for (const w of featuredWatches) {
    entries.push({
      url: `${baseUrl}/watches/${w.slug}`,
      lastModified: new Date(w.updated_at),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return entries;
}
