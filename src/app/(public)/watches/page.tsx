import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { StarterCatalogueClient } from "@/components/watches/StarterCatalogueClient";

export const metadata: Metadata = {
  title: "Watch Catalogue",
  description:
    "Explore traditional wristwatches on WatchoSpec with verified Indian retail prices and sourced specifications.",
};

export default async function WatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Watches" }]} />
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="editorial-kicker">Catalogue</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Watch Catalogue
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Traditional wristwatches across Casio, Titan, Seiko, Timex, Citizen,
          G-Shock, HMT, and Tissot.
        </p>
      </div>
      <StarterCatalogueClient initialQuery={params.q ?? ""} />
    </div>
  );
}
