import { OwnerEditorialClient } from "@/components/owner/OwnerEditorialClient";
import { getSiteSettings } from "@/lib/data/site-settings";
import { getIstDateKey } from "@/lib/domain/editorial";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { EditorialAward, WatchReviewWithWatch } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function OwnerEditorialPage() {
  const [{ settings }, ssrClient] = await Promise.all([
    getSiteSettings(),
    createServerSupabaseClient(),
  ]);
  const db = createAdminSupabaseClient() ?? ssrClient;
  const pollDate = getIstDateKey();

  let watches: Array<{ id: string; name: string; brandName: string }> = [];
  let awards: Array<
    EditorialAward & {
      watch?: { id: string; name: string; slug: string; brand?: { name: string } | null } | null;
    }
  > = [];
  let reviews: WatchReviewWithWatch[] = [];
  let totalVotes = 0;

  if (db) {
    const [watchRes, awardRes, reviewRes, voteRes] = await Promise.all([
      db
        .from("watches")
        .select("id, name, brand:brands(name)")
        .order("name", { ascending: true }),
      db
        .from("editorial_awards")
        .select("*, watch:watches(id, name, slug, brand:brands(name))")
        .order("created_at", { ascending: false }),
      db
        .from("watch_reviews")
        .select("*, watch:watches(id, name, slug, brand:brands(name))")
        .order("created_at", { ascending: false }),
      db
        .from("daily_watch_votes")
        .select("id", { count: "exact", head: true })
        .eq("poll_date", pollDate),
    ]);

    watches = (watchRes.data ?? []).map((row) => {
      const r = row as unknown as {
        id: string;
        name: string;
        brand: { name: string } | null;
      };
      return {
        id: r.id,
        name: r.name,
        brandName: r.brand?.name ?? "Unknown",
      };
    });

    awards = (awardRes.data as unknown as typeof awards) ?? [];
    reviews = (reviewRes.data as unknown as WatchReviewWithWatch[]) ?? [];
    totalVotes = voteRes.count ?? 0;
  }

  const storedPoll = settings.pro_guide_settings?.daily_poll;

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
          Editorial &amp; Awards
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Curate editorial badges, choose today&apos;s Daily Watch Poll, and
          approve or delete user reviews.
        </p>
      </div>

      <OwnerEditorialClient
        watches={watches}
        awards={awards}
        reviews={reviews}
        initialPoll={{
          question:
            settings.daily_poll_question ??
            storedPoll?.question ??
            "Which timepiece earns your wrist today?",
          watchAId:
            settings.daily_poll_watch_a_id ?? storedPoll?.watch_a_id ?? "",
          watchBId:
            settings.daily_poll_watch_b_id ?? storedPoll?.watch_b_id ?? "",
        }}
        todayVoteSummary={{ pollDate, totalVotes }}
      />
    </div>
  );
}
