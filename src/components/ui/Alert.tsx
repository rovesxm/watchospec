import * as React from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

export type AlertVariant = "info" | "success" | "warning" | "danger";

const alertStyles: Record<
  AlertVariant,
  { container: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  info: {
    container:
      "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[var(--status-info)]/25",
    Icon: Info,
  },
  success: {
    container:
      "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[var(--status-success)]/25",
    Icon: CheckCircle2,
  },
  warning: {
    container:
      "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[var(--status-warning)]/30",
    Icon: AlertTriangle,
  },
  danger: {
    container:
      "bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[var(--status-danger)]/30",
    Icon: AlertCircle,
  },
};

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Alert({
  variant = "info",
  title,
  children,
  className = "",
}: AlertProps) {
  const { container, Icon } = alertStyles[variant];

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-[6px] border p-3.5 text-sm ${container} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="space-y-1">
        {title && <p className="font-semibold leading-snug">{title}</p>}
        <div className="text-xs leading-relaxed opacity-95">{children}</div>
      </div>
    </div>
  );
}
