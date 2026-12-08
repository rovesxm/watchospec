import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button, ButtonLink } from "./Button";

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[6px] border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-12 text-center">
      <p className="font-editorial text-xl text-[var(--text-primary)]">{title}</p>
      <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
        {description}
      </p>
      {actionLabel && actionHref && (
        <div className="mt-5">
          <ButtonLink href={actionHref} variant="secondary" size="sm">
            {actionLabel}
          </ButtonLink>
        </div>
      )}
      {actionLabel && onAction && !actionHref && (
        <div className="mt-5">
          <Button onClick={onAction} variant="secondary" size="sm">
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We could not load this section right now. Please try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center rounded-[6px] border border-[var(--status-danger)]/30 bg-[var(--status-danger-bg)] px-6 py-10 text-center"
    >
      <p className="font-editorial text-lg text-[var(--status-danger)]">
        {title}
      </p>
      <p className="mt-1.5 max-w-md text-sm text-[var(--text-primary)]">
        {description}
      </p>
      {onRetry && (
        <Button onClick={onRetry} variant="secondary" size="sm" className="mt-4">
          Try again
        </Button>
      )}
    </div>
  );
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                prefetch={true}
                className="transition-opacity hover:text-[var(--text-primary)]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                className={isLast ? "font-medium text-[var(--text-primary)]" : ""}
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages: Array<number | "ellipsis"> = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    if (start > 2) pages.push("ellipsis");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push("ellipsis");
    pages.push(totalPages);
  }

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4"
    >
      <span className="text-xs text-[var(--text-secondary)] tabular-nums">
        Page {currentPage} of {totalPages}
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </Button>

        {pages.map((p, idx) =>
          p === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-xs text-[var(--text-secondary)]"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === currentPage ? "page" : undefined}
              className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-[4px] border px-2 text-xs font-medium tabular-nums transition-colors ${
                p === currentPage
                  ? "border-[var(--brand-deep)] bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-color)]"
              }`}
            >
              {p}
            </button>
          )
        )}

        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
