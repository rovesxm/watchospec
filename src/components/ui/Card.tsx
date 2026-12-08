import * as React from "react";

export type CardVariant = "surface" | "subtle" | "editorial" | "stat";

const cardVariants: Record<CardVariant, string> = {
  surface:
    "bg-[var(--bg-surface)] border border-black/10 dark:border-white/10 rounded-2xl",
  subtle:
    "bg-[var(--bg-subtle)] border border-black/10 dark:border-white/10 rounded-2xl",
  editorial:
    "bg-[var(--bg-surface)] border border-black/10 dark:border-white/10 rounded-2xl transition-[transform,border-color] duration-200 ease-out lg:hover:-translate-y-0.5 hover:border-[var(--accent-gold)]/70",
  stat: "bg-[var(--bg-surface)] border border-black/10 dark:border-white/10 rounded-2xl p-4",
};

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

export function Card({
  variant = "surface",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div className={`${cardVariants[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
}
