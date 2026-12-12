import type { Metadata } from "next";
import { Alert, Badge, Breadcrumb, ButtonLink, Card, DataTable } from "@/components/ui";
import { getSiteSettings } from "@/lib/data/site-settings";
import { SPECOSCORE_CATEGORIES } from "@/lib/domain/specoscore";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "SpecoScore Methodology",
  description:
    "How WatchoSpec calculates SpecoScore out of 100 across 9 horological categories.",
};

export default async function SpecoScoreMethodologyPage() {
  const { settings } = await getSiteSettings();
  const weights = settings.specoscore_weights;

  const weightRows = SPECOSCORE_CATEGORIES.map((cat) => [
    <span key={cat.key} className="font-medium">
      {cat.label}
    </span>,
    <Badge key={`${cat.key}-w`} variant="brass" className="tabular-nums">
      {weights[cat.key]}%
    </Badge>,
    <span key={`${cat.key}-d`} className="text-xs text-[var(--text-secondary)]">
      {cat.description}
    </span>,
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "SpecoScore Methodology" },
        ]}
      />

      <div className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
        <p className="editorial-kicker">Transparent Rating System</p>
        <h1 className="font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          SpecoScore Methodology
        </h1>
        <p className="prose-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          SpecoScore is WatchoSpec&apos;s weighted 0–100 editorial benchmark
          comparing watches across nine horological pillars.
        </p>
      </div>

      <Alert variant="info" title="Editorial Evaluation Notice">
        SpecoScore is WatchoSpec&apos;s own structured evaluation based on
        verified specifications and editorial assessment—not a scientific or
        laboratory measurement. No score is generated when any category lacks
        verified data.
      </Alert>

      <Card variant="surface" className="p-6 space-y-4">
        <h2 className="font-editorial text-xl text-[var(--text-primary)]">
          Formula &amp; Incomplete Data Rule
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          Each of the nine categories receives an evaluated score from{" "}
          <code>0</code> to <code>100</code>. The final SpecoScore is the
          weighted average using the owner-configured weights below (summing to{" "}
          <strong>100%</strong>). If any category has not been scored, the watch
          is clearly flagged as <strong>Incomplete data</strong> and is excluded
          from SpecoScore comparison winners.
        </p>
      </Card>

      <div className="space-y-3">
        <h2 className="font-editorial text-xl text-[var(--text-primary)]">
          Current Category Weights
        </h2>
        <DataTable
          headers={["Category", "Weight", "What Is Evaluated"]}
          rows={weightRows}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/compare" variant="primary">
          Open Comparison Engine
        </ButtonLink>
        <ButtonLink href="/watches" variant="secondary">
          Browse Watches
        </ButtonLink>
      </div>
    </div>
  );
}
