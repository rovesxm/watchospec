import * as React from "react";

export type CardVariant = "surface" | "subtle" | "editorial" | "stat";

const cardVariants: Record<CardVariant, string> = {
  surface:
    "bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[14px] shadow-[0_2px_10px_rgba(31,42,46,0.04)] dark:shadow-[0_4px_16px_rgba(16,24,21,0.35)]",
  subtle:
    "bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-[14px]",
  editorial:
    "bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[14px] shadow-[0_2px_10px_rgba(31,42,46,0.04)] dark:shadow-[0_4px_16px_rgba(16,24,21,0.35)] transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--accent-gold)] hover:shadow-md",
  stat: "bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[14px] p-4 shadow-[0_2px_10px_rgba(31,42,46,0.04)]",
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
