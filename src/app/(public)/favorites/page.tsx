import type { Metadata } from "next";
import { PhasePreviewPage } from "@/components/layout/PhasePreviewPage";

export const metadata: Metadata = {
  title: "Favorites",
  description: "Your saved favorite watches on WatchoSpec.",
};

export default function FavoritesPage() {
  return (
    <PhasePreviewPage
      breadcrumbLabel="Favorites"
      kicker="Saved Watches"
      title="Your Favorite Watches"
      description="Sign in to bookmark watches from the WatchoSpec catalogue and access them from your dashboard."
      phaseLabel="Phase 2"
      highlights={[
        "Backed by PostgreSQL favorites table with strict per-user RLS.",
        "Accessible from both the navigation bar and your personal dashboard.",
      ]}
    />
  );
}
