import type { MetadataRoute } from "next";
import {
  getPublishedBrands,
  getPublishedWatches,
} from "@/lib/data/catalogue";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://watchospec.vercel.app"
  ).replace(/\/+$/, "");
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
    "/pro-fit",
    "/about",
    "/contact",
  ];

  const [{ watches }, { brands }] = await Promise.all([
    getPublishedWatches(),
    getPublishedBrands(),
  ]);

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
