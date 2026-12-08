import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { BrandsDirectoryClient } from "@/components/brands/BrandsDirectoryClient";
import { getPublishedBrands } from "@/lib/data/catalogue";

export const metadata: Metadata = {
  title: "A–Z Watch Brands (Alba to Zodiac)",
  description:
    "Explore 480+ traditional watch brands from A to Z: heritage timelines, founders, calibres, and verified Indian wristwatches.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    title: "A–Z Watch Brands — WatchoSpec India",
    description:
      "Heritage timelines, signature calibres, and linked wristwatches across 480+ A–Z watchmakers.",
    url: "/brands",
    images: [
      {
        url: "/api/og?title=Watch%20Brands%20A%E2%80%93Z&subtitle=Alba%20to%20Zodiac%20%C2%B7%20Horology%20Stories",
        width: 1200,
        height: 630,
        alt: "A–Z Watch Brands — WatchoSpec India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "A–Z Watch Brands — WatchoSpec India",
    description: "Horological brand stories from Alba to Zodiac.",
    images: ["/api/og"],
  },
};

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
