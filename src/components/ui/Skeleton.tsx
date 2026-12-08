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
    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-[var(--bg-surface)] p-4 space-y-3">
      <Skeleton className="aspect-[4/3] w-full bg-[#FFFFFF] dark:bg-[#1A2622]" />
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}
