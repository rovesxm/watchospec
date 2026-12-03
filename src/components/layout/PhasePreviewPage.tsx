import { Alert, Badge, Breadcrumb, ButtonLink, Card } from "@/components/ui";

export function PhasePreviewPage({
  breadcrumbLabel,
  kicker,
  title,
  description,
  phaseLabel,
  highlights,
}: {
  breadcrumbLabel: string;
  kicker: string;
  title: string;
  description: string;
  phaseLabel: string;
  highlights: string[];
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: breadcrumbLabel }]}
      />

      <div className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="editorial-kicker">{kicker}</span>
          <Badge variant="brass">{phaseLabel}</Badge>
        </div>
        <h1 className="font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          {title}
        </h1>
        <p className="prose-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      </div>

      <Alert variant="info" title={`Scheduled for ${phaseLabel}`}>
        We are building WatchoSpec one phase at a time with full database
        backing. No mock metrics or fabricated entries are shown here.
      </Alert>

      <Card variant="surface" className="p-6 space-y-4">
        <h2 className="font-editorial text-xl text-[var(--text-primary)]">
          What activates in {phaseLabel}
        </h2>
        <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
          {highlights.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-color)]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="pt-2 flex flex-wrap gap-3">
          <ButtonLink href="/" variant="primary" size="sm">
            Back to Homepage
          </ButtonLink>
          <ButtonLink href="/watches" variant="secondary" size="sm">
            View Starter Watches
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
