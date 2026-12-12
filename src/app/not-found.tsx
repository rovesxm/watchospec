import { Watch } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#F6F3EC] px-4 py-20 text-center dark:bg-[#101815]">
      <div className="w-full max-w-md rounded-2xl border border-[#E4DECF] bg-white p-8 shadow-sm dark:border-[#26332E] dark:bg-[#17221E]">
        <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#B08D4F]/30 bg-[#B08D4F]/10 text-[#B08D4F] dark:border-[#D4B27A]/30 dark:text-[#D4B27A]">
          <Watch className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B08D4F] dark:text-[#D4B27A]">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#1F2A2E] dark:text-[#EDE8DC]">
          This reference is not in our archive.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6B7378] dark:text-[#9CA8A3]">
          The watch page or section you requested could not be located. Return
          to WatchoSpec Home or explore our verified catalogue.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" variant="primary">
            Back to Home
          </ButtonLink>
          <ButtonLink href="/watches" variant="secondary">
            Browse Watches
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
