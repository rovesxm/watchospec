import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WatchBuyerGuideView } from "@/components/guides/GuideTemplate";
import {
  getGuideBySlug,
  getHydratedGuideWatches,
} from "@/lib/data/guides";

export function buildGuideMetadata(slug: string): Metadata {
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return { title: "Buying Guide Not Found" };
  }

  return {
    title: guide.seoTitle,
    description: guide.description,
    alternates: {
      canonical: guide.href,
    },
    openGraph: {
      type: "article",
      locale: "en_IN",
      siteName: "WatchoSpec",
      url: guide.href,
      title: `${guide.seoTitle} — WatchoSpec India`,
      description: guide.description,
      images: [
        {
          url: `/api/og?title=${encodeURIComponent(guide.seoTitle)}&subtitle=${encodeURIComponent("Verified INR Specs & Honest Trade-Offs")}`,
          width: 1200,
          height: 630,
          alt: `${guide.seoTitle} — WatchoSpec India`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${guide.seoTitle} — WatchoSpec India`,
      description: guide.description,
      images: ["/api/og"],
    },
  };
}

export async function GuideRouteShell({ slug }: { slug: string }) {
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const { primary, secondary } = await getHydratedGuideWatches(guide);

  return (
    <WatchBuyerGuideView
      guide={guide}
      primaryCards={primary}
      secondaryCards={secondary}
    />
  );
}
