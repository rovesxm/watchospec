import * as React from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[5px] bg-[var(--bg-subtle)] ${className}`}
    />
  );
}

export function WatchCardSkeleton() {
  return (
    <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 space-y-3">
      <Skeleton className="aspect-[4/5] w-full" />
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}
