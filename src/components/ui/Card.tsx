import * as React from "react";

export type CardVariant = "surface" | "subtle" | "editorial" | "stat";

const cardVariants: Record<CardVariant, string> = {
  surface:
    "bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[8px]",
  subtle:
    "bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-[8px]",
  editorial:
    "bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[8px] transition-[transform,box-shadow,border-color] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-md hover:border-[var(--text-primary)]/25",
  stat: "bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[8px] p-4",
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
