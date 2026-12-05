import * as React from "react";

export type BadgeVariant =
  | "default"
  | "brass"
  | "deep"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "sample"
  | "winner"
  | "promoted";

const badgeVariants: Record<BadgeVariant, string> = {
  default:
    "bg-[var(--badge-bg,var(--bg-subtle))] text-[var(--badge-text-color,var(--text-secondary))] border-[var(--border-hairline)]",
  brass:
    "bg-transparent text-[var(--accent-text)] border-[var(--accent-color)]",
  deep: "bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)] border-transparent",
  success:
    "bg-[var(--status-success-bg)] text-[var(--status-success)] border-transparent",
  warning:
    "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-transparent",
  danger:
    "bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-transparent",
  info: "bg-[var(--status-info-bg)] text-[var(--status-info)] border-transparent",
  sample:
    "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[var(--status-warning)]/30 uppercase tracking-wider font-semibold",
  winner:
    "bg-[var(--winner-tint)] text-[var(--winner-text)] border-[var(--winner-fill)]/40 font-semibold",
  promoted:
    "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--accent-color)] uppercase tracking-wider font-semibold",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  variant = "default",
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] leading-4 font-medium ${badgeVariants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
