import * as React from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-[5px] bg-[var(--bg-subtle)] ${className}`}
    />
  );
}

export function WatchCardSkeleton() {
  return (
    <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 space-y-3">
      <Skeleton className="aspect-square w-full bg-[#EFEAE0]/60 dark:bg-[#1E2C27]" />
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}
