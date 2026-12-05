import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge, Breadcrumb, Card } from "@/components/ui";
import { BrandStoryTriggerButton } from "@/components/brands/BrandStoryModal";
import { findBrandStory } from "@/data/brandStories";
import { getPublishedBrands } from "@/lib/data/catalogue";

export const metadata: Metadata = {
  title: "Watch Brands",
  description:
    "Traditional watch brands featured on WatchoSpec India: HMT, Titan, DWC, Argos, Bangalore Watch Company, Casio, G-Shock, Timex, Seiko, Citizen, Orient, Tissot, Omega, and Rolex.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    title: "Heritage & Contemporary Watch Brands — WatchoSpec India",
    description:
      "Founding histories, signature calibres, and linked wristwatches from Indian heritage houses and global watchmakers.",
    url: "/brands",
    images: [
      {
        url: "/api/og?title=Watch%20Brands%20%E2%80%94%20WatchoSpec%20India&subtitle=HMT%2C%20Titan%2C%20DWC%2C%20Seiko%2C%20Citizen%2C%20Casio%20%26%20Tissot",
        width: 1200,
        height: 630,
        alt: "Watch Brands — WatchoSpec India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Watch Brands — WatchoSpec India",
    description: "Horological brand stories and linked catalogues.",
    images: ["/api/og"],
  },
};

export default async function BrandsPage() {
  const { brands } = await getPublishedBrands();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Brands" }]} />
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="editorial-kicker">Watchmakers</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Watch Brands on WatchoSpec
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Verified horological brand histories, signature calibres, and linked
          traditional wristwatch catalogues.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {brands.map((brand) => {
          const story = findBrandStory(brand.slug) ?? findBrandStory(brand.name);
          const summaryText =
            brand.story ??
            story?.summary ??
            `Founding year: ${brand.founding_year ?? "Not available"}.`;

          return (
            <Card
              key={brand.id}
              variant="editorial"
              className="flex h-full flex-col justify-between p-5 space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--text-secondary)]">
                    {brand.country ?? story?.country ?? "Not available"}
                    {(brand.founding_year ?? story?.foundingYear)
                      ? ` · Est. ${brand.founding_year ?? story?.foundingYear}`
                      : ""}
                  </span>
                  {brand.is_sample && <Badge variant="sample">Sample</Badge>}
                </div>

                <Link
                  href={`/brands/${brand.slug}`}
                  className="block font-editorial text-2xl text-[var(--text-primary)] hover:underline underline-offset-4"
                >
                  {brand.name}
                </Link>

                <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-3">
                  {summaryText}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                <BrandStoryTriggerButton story={story} />
                <Link
                  href={`/brands/${brand.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline underline-offset-4"
                >
                  Catalogue <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
