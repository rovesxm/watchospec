import type { Metadata } from "next";
import { Alert, Badge, Breadcrumb, Card } from "@/components/ui";
import { STARTER_BRANDS } from "@/lib/data/sample-preview";

export const metadata: Metadata = {
  title: "Watch Brands",
  description:
    "Traditional watch brands featured on WatchoSpec India: Casio, Titan, Seiko, Timex, Citizen, G-Shock, HMT, and Tissot.",
};

export default function BrandsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Brands" }]} />
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="editorial-kicker">Watchmakers</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Featured Watch Brands
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Editorial brand profiles, verified founding details, and catalogue
          collections managed by the WatchoSpec owner.
        </p>
      </div>

      <Alert variant="info" title="Phase 2 & 5 Brand Management">
        Full brand stories, logos, founding years, and linked models become
        owner-editable in Phase 2 and Phase 5. No brand history is invented.
      </Alert>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STARTER_BRANDS.map((brand) => (
          <Card key={brand.slug} variant="editorial" className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--text-secondary)]">
                {brand.country}
              </span>
              <Badge variant="sample">Sample Data</Badge>
            </div>
            <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
              {brand.name}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Founding year &amp; heritage story: Not available (owner entry
              pending).
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
