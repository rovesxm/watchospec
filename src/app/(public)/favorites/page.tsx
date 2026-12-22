import type { Metadata } from "next";
import { Alert, Breadcrumb, ButtonLink, EmptyState } from "@/components/ui";
import { WatchCard } from "@/components/watches/WatchCard";
import { getCurrentUserContext } from "@/lib/auth/guards";
import {
  getPublishedWatches,
  getUserFavoriteWatchIds,
} from "@/lib/data/catalogue";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Favorites",
  description: "Your saved favorite watches on WatchoSpec.",
  alternates: {
    canonical: "/favorites",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function FavoritesPage() {
  const supabaseReady = isSupabaseConfigured();
  const authUser = await getCurrentUserContext();

  if (!supabaseReady || !authUser) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <Breadcrumb
          items={[{ label: "Home", href: "/" }, { label: "Favorites" }]}
        />
        <div className="border-b border-[var(--border-hairline)] pb-5">
          <p className="editorial-kicker">Saved Watches</p>
          <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)]">
            Your Favorite Watches
          </h1>
        </div>
        {!supabaseReady ? (
          <Alert variant="warning" title="Supabase Not Configured">
            Connect Supabase in <code>.env.local</code> and sign in to persist
            your favorite watches across devices.
          </Alert>
        ) : (
          <EmptyState
            title="Sign in to view your favorites"
            description="Bookmark watches across the WatchoSpec catalogue and revisit them anytime from your account."
            actionLabel="Sign in"
            actionHref="/login?next=/favorites"
          />
        )}
      </div>
    );
  }

  const [favoriteIds, { watches }] = await Promise.all([
    getUserFavoriteWatchIds(authUser.userId),
    getPublishedWatches(),
  ]);

  const favoriteWatches = watches.filter((w) => favoriteIds.includes(w.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Favorites" }]}
      />
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <p className="editorial-kicker">Saved Watches</p>
          <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)]">
            Your Favorite Watches ({favoriteWatches.length})
          </h1>
        </div>
        <ButtonLink href="/watches" variant="secondary" size="sm">
          Browse Catalogue
        </ButtonLink>
      </div>

      {favoriteWatches.length === 0 ? (
        <EmptyState
          title="No favorite watches saved yet"
          description="Tap the heart icon on any watch card or detail page to save it here."
          actionLabel="Explore Watches"
          actionHref="/watches"
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {favoriteWatches.map((watch) => (
            <WatchCard
              key={watch.id}
              watch={watch}
              initialFavorited={true}
              isSignedIn={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}
