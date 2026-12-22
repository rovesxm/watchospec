import type { Metadata } from "next";
import Link from "next/link";
import { Award } from "lucide-react";
import { Alert, Badge, Breadcrumb, Card } from "@/components/ui";
import { getAllPublishedAwards } from "@/lib/data/editorial";
import { formatINR } from "@/lib/domain/format";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { awards, source } = await getAllPublishedAwards();

  return {
    title: "Editorial Awards",
    description:
      "WatchoSpec's owner-curated editorial badges and annual horology honours.",
    alternates: {
      canonical: "/awards",
    },
    ...(awards.length === 0 || source === "fallback"
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

export default async function AwardsPage() {
  const { awards, source } = await getAllPublishedAwards();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Awards" }]} />

      <div className="border-b border-[var(--border-hairline)] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="editorial-kicker">Editorial Honours</p>
          <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
            WatchoSpec Editorial Awards
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            Curated badges such as Editor&apos;s Choice, Best Design, and Budget
            King awarded across verified mechanical and quartz timepieces.
          </p>
        </div>
        {source === "fallback" && <Badge variant="sample">Sample Data</Badge>}
      </div>

      {awards.length === 0 ? (
        <Alert variant="info">
          No editorial awards have been published yet. Add badges from the Owner
          Editorial console.
        </Alert>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {awards.map((award) => (
            <Card key={award.id} variant="surface" className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="brass" className="gap-1">
                    <Award className="h-3 w-3" />
                    {award.badge_label}
                  </Badge>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                    {award.watch.brand.name}
                  </p>
                  <Link
                    href={`/watches/${award.watch.slug}`}
                    className="font-editorial text-xl text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    {award.watch.name}
                  </Link>
                </div>

                {award.category && award.category !== award.badge_label && (
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {award.category}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-xs">
                <span className="font-medium text-[var(--text-primary)] tabular-nums">
                  {award.watch.price_inr !== null
                    ? formatINR(award.watch.price_inr)
                    : "Price N/A"}
                </span>
                <Link
                  href={`/watches/${award.watch.slug}`}
                  className="text-[var(--accent-text)] underline underline-offset-4"
                >
                  View watch →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
