import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Access Restricted",
  robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-4 py-20 text-center">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--status-danger)]/30 bg-[var(--status-danger-bg)] text-[var(--status-danger)]">
        <ShieldAlert className="h-5 w-5" />
      </div>
      <p className="editorial-kicker">403 · Owner Access Only</p>
      <h1 className="mt-2 font-editorial text-3xl text-[var(--text-primary)]">
        You do not have permission to view this area.
      </h1>
      <p className="mt-3 max-w-md text-sm text-[var(--text-secondary)]">
        The WatchoSpec Owner Panel is strictly restricted to the verified owner
        account server-side.
      </p>
      <div className="mt-6 flex gap-3">
        <ButtonLink href="/" variant="primary">
          Return Home
        </ButtonLink>
        <ButtonLink href="/dashboard" variant="secondary">
          Go to My Account
        </ButtonLink>
      </div>
    </main>
  );
}
