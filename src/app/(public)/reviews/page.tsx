import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import { Alert, Badge, Breadcrumb, Card } from "@/components/ui";
import { getLatestPublicReviews } from "@/lib/data/editorial";
import { formatIndianDate } from "@/lib/domain/format";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { reviews } = await getLatestPublicReviews();

  return {
    title: "Watch Reviews",
    description:
      "Community 1–5 star ratings and hands-on collector reviews on WatchoSpec.",
    alternates: {
      canonical: "/reviews",
    },
    ...(reviews.length === 0
      ? { robots: { index: false, follow: true } }
      : {}),
    openGraph: {
      type: "website",
      locale: "en_IN",
      title: "Collector Watch Reviews — WatchoSpec India",
      description:
        "Verified 1–5 star horology community ratings and real ownership notes across India.",
      url: "/reviews",
      images: [
        {
          url: "/api/og?title=WatchoSpec%20Collector%20Reviews&subtitle=Verified%201%E2%80%935%20Star%20Ownership%20Notes",
          width: 1200,
          height: 630,
          alt: "Collector Watch Reviews — WatchoSpec India",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Collector Watch Reviews — WatchoSpec India",
      description: "Real Indian collector watch reviews and ratings.",
      images: ["/api/og"],
    },
  };
}

export default async function ReviewsPage() {
  const { reviews } = await getLatestPublicReviews();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Reviews" }]} />

      <div className="border-b border-[var(--border-hairline)] pb-4">
        <p className="editorial-kicker">Collector Reviews</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Community Reviews
        </h1>
      </div>

      {reviews.length === 0 ? (
        <Alert variant="info">
          No community reviews have been posted yet. Open any watch in the{" "}
          <Link href="/watches" className="underline underline-offset-4">
            watch catalogue
          </Link>{" "}
          while signed in to submit the first review.
        </Alert>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <Card key={review.id} variant="surface" className="p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="brass" className="gap-1">
                    <Star className="h-3 w-3 fill-current" />
                    {review.rating} / 5
                  </Badge>
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {review.reviewer_name ?? "Verified Collector"}
                  </span>
                </div>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  {formatIndianDate(review.created_at.slice(0, 10))}
                </span>
              </div>

              {review.watch && (
                <Link
                  href={`/watches/${review.watch.slug}`}
                  className="block font-editorial text-lg text-[var(--text-primary)] hover:underline underline-offset-4"
                >
                  {review.watch.brand?.name ? `${review.watch.brand.name} ` : ""}
                  {review.watch.name}
                </Link>
              )}

              {review.title && (
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {review.title}
                </p>
              )}
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {review.body ?? review.comment}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
