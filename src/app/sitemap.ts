import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import {
  getPublishedBrands,
  getPublishedWatches,
} from "@/lib/data/catalogue";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticRoutes = [
    "",
    "/watches",
    "/compare",
    "/specoscore",
    "/reviews",
    "/deals",
    "/marketplace",
    "/brands",
    "/awards",
    "/pro-guide",
    "/about",
    "/contact",
  ];

  const [{ watches }, { brands }] = await Promise.all([
    getPublishedWatches(),
    getPublishedBrands(),
  ]);

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date("2026-12-04T00:00:00.000Z"),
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

  for (const w of watches) {
    entries.push({
      url: `${baseUrl}/watches/${w.slug}`,
      lastModified: new Date(w.updated_at),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return entries;
}
