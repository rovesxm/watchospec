import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const publicRoutes = [
    "",
    "/watches",
    "/compare",
    "/reviews",
    "/deals",
    "/marketplace",
    "/brands",
    "/awards",
    "/pro-guide",
    "/about",
    "/contact",
  ];

  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date("2026-12-04T00:00:00.000Z"),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.7,
  }));
}
