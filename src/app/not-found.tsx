import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-4 py-20 text-center">
      <p className="editorial-kicker">404 · Page Not Found</p>
      <h1 className="mt-3 font-editorial text-4xl text-[var(--text-primary)] sm:text-5xl">
        This reference is not in our archive.
      </h1>
      <p className="mt-3 max-w-md text-sm text-[var(--text-secondary)]">
        The watch page or section you requested could not be located. Return to
        the WatchoSpec homepage or browse our catalogue.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" variant="primary">
          Back to Homepage
        </ButtonLink>
        <ButtonLink href="/watches" variant="secondary">
          Browse Watches
        </ButtonLink>
      </div>
    </main>
  );
}
