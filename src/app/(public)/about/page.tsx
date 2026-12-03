import type { Metadata } from "next";
import { Breadcrumb, Card } from "@/components/ui";

export const metadata: Metadata = {
  title: "About WatchoSpec",
  description:
    "About WatchoSpec India — verified watch specifications, objective comparisons, and horological clarity.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About" }]} />
      <div className="space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <p className="editorial-kicker">Editorial Standards</p>
        <h1 className="font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          About WatchoSpec
        </h1>
      </div>
      <Card variant="surface" className="p-6 sm:p-8 space-y-4 prose-measure text-sm leading-relaxed text-[var(--text-secondary)]">
        <p>
          <strong className="text-[var(--text-primary)]">WatchoSpec</strong>{" "}
          (<em>Know Your Watch. Compare Smarter. Buy Better.</em>) is built
          for Indian watch buyers and collectors who want verified
          specifications without marketing noise.
        </p>
        <p>
          Every specification stored on WatchoSpec records its primary source
          and verification date. Missing fields are explicitly shown as{" "}
          <strong className="text-[var(--text-primary)]">
            &ldquo;Not available&rdquo;
          </strong>{" "}
          rather than guessed, and retail prices in INR always display an{" "}
          <strong className="text-[var(--text-primary)]">
            &ldquo;as of [date]&rdquo;
          </strong>{" "}
          timestamp.
        </p>
      </Card>
    </div>
  );
}
