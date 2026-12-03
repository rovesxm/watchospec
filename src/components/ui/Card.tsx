import * as React from "react";

export type CardVariant = "surface" | "subtle" | "editorial" | "stat";

const cardVariants: Record<CardVariant, string> = {
  surface:
    "bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[6px]",
  subtle:
    "bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-[6px]",
  editorial:
    "bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[6px] transition-colors hover:border-[var(--accent-color)]",
  stat: "bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[6px] p-4",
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
