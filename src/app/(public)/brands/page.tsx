import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Alert, Badge, Breadcrumb, Card } from "@/components/ui";
import { getPublishedBrands } from "@/lib/data/catalogue";

export const metadata: Metadata = {
  title: "Watch Brands",
  description:
    "Traditional watch brands featured on WatchoSpec India: Casio, Titan, Seiko, Timex, Citizen, G-Shock, HMT, and Tissot.",
};

export default async function BrandsPage() {
  const { brands, source } = await getPublishedBrands();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Brands" }]} />
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="editorial-kicker">Watchmakers</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Watch Brands on WatchoSpec
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Editorial brand pages with verified founding metadata and linked
          traditional wristwatch catalogues.
        </p>
      </div>

      {source === "fallback" && (
        <Alert variant="info" title="Starter Sample Brands">
          Brand stories, logos, and founding years become editable in{" "}
          <code>/owner/brands</code> once Supabase is connected. No brand
          history is fabricated.
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {brands.map((brand) => (
          <Link key={brand.id} href={`/brands/${brand.slug}`}>
            <Card
              variant="editorial"
              className="flex h-full flex-col justify-between p-5 space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--text-secondary)]">
                    {brand.country ?? "Not available"}
                  </span>
                  {brand.is_sample && <Badge variant="sample">Sample Data</Badge>}
                </div>
                <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
                  {brand.name}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                  {brand.story
                    ? brand.story
                    : `Founding year: ${
                        brand.founding_year ?? "Not available"
                      }. Story pending owner entry.`}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)]">
                Explore {brand.name} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
