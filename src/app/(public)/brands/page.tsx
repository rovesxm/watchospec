import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { BrandsDirectoryClient } from "@/components/brands/BrandsDirectoryClient";
import { getPublishedBrands } from "@/lib/data/catalogue";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { brands } = await getPublishedBrands();
  const count = brands.length;
  const title = `A–Z Watch Brands (${count} Watchmakers, Alba to Zodiac)`;
  const description = `Explore ${count} traditional watch brands from Alba to Zodiac: heritage timelines, country of origin, calibres, and INR watch prices on WatchoSpec.`;

  return {
    title,
    description,
    alternates: {
      canonical: "/brands",
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "WatchoSpec",
      title: `${title} — WatchoSpec India`,
      description,
      url: "/brands",
      images: [
        {
          url: `/api/og?title=${encodeURIComponent(`${count} Watch Brands A–Z`)}&subtitle=${encodeURIComponent("Alba to Zodiac · Heritage & Calibre Directory")}`,
          width: 1200,
          height: 630,
          alt: "A–Z Watch Brands — WatchoSpec India",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — WatchoSpec India`,
      description,
      images: ["/api/og"],
    },
  };
}

export default async function BrandsPage() {
  const { brands } = await getPublishedBrands();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Brands" }]} />
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <p className="editorial-kicker">A–Z Watchmakers</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Watch Brands ({brands.length})
        </h1>
      </div>

      <BrandsDirectoryClient brands={brands} />
    </div>
  );
}
