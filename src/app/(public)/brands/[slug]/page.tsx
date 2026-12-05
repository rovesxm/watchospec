import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Badge, Breadcrumb, Card, EmptyState } from "@/components/ui";
import { BrandStoryTriggerButton } from "@/components/brands/BrandStoryModal";
import { WatchCard } from "@/components/watches/WatchCard";
import { findBrandStory } from "@/data/brandStories";
import { getBrandBySlug, getUserFavoriteWatchIds } from "@/lib/data/catalogue";
import { getCurrentUserContext } from "@/lib/auth/guards";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { brand } = await getBrandBySlug(slug);
  if (!brand) return { title: "Brand Not Found" };

  return {
    title: `${brand.name} Watches & Brand Profile`,
    description: `Explore ${brand.name} watches, specifications, and verified models on WatchoSpec India.`,
  };
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ brand, watches }, authUser] = await Promise.all([
    getBrandBySlug(slug),
    getCurrentUserContext(),
  ]);

  if (!brand) notFound();

  const favoriteIds = await getUserFavoriteWatchIds(authUser?.userId ?? null);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Brands", href: "/brands" },
          { label: brand.name },
        ]}
      />

      <Card variant="surface" className="p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="editorial-kicker">
              {brand.country ?? "Country Not Available"}
            </span>
            {brand.is_sample && <Badge variant="sample">Sample Data</Badge>}
          </div>
          {brand.official_url && (
            <a
              href={brand.official_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-text)] underline underline-offset-4"
            >
              Official Brand Website <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
            {brand.name}
          </h1>
          <BrandStoryTriggerButton
            story={findBrandStory(brand.slug) ?? findBrandStory(brand.name)}
          />
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          Founded: {brand.founding_year ?? findBrandStory(brand.slug)?.foundingYear ?? "Not available"}
        </p>

        <p className="prose-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          {brand.story ??
            findBrandStory(brand.slug)?.summary ??
            "Brand history and editorial overview have not been entered yet. WatchoSpec never invents unverified brand heritage."}
        </p>
      </Card>

      <section className="space-y-5">
        <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-3">
          <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
            {brand.name} Catalogue ({watches.length})
          </h2>
        </div>

        {watches.length === 0 ? (
          <EmptyState
            title={`No published ${brand.name} watches yet`}
            description="Watches added and published for this brand in the Owner Panel will appear here."
            actionLabel="Browse all watches"
            actionHref="/watches"
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {watches.map((watch) => (
              <WatchCard
                key={watch.id}
                watch={watch}
                initialFavorited={favoriteIds.includes(watch.id)}
                isSignedIn={Boolean(authUser)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
