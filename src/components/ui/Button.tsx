import * as React from "react";
import Link from "next/link";

export type ButtonVariant =
  | "primary"
  | "ink"
  | "secondary"
  | "tertiary"
  | "ghost"
  | "danger"
  | "inverse"
  | "inverseOutline";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)] hover:bg-[var(--brand-deep-hover)] border border-transparent",
  ink: "bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-90 border border-transparent",
  secondary:
    "bg-transparent text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[var(--accent-color)] hover:bg-[var(--bg-subtle)]",
  tertiary:
    "bg-transparent text-[var(--accent-text)] underline underline-offset-4 decoration-[var(--accent-color)] hover:opacity-80 border border-transparent px-0",
  ghost:
    "bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] border border-transparent",
  danger:
    "bg-[var(--status-danger)] text-white hover:opacity-90 border border-transparent",
  inverse:
    "bg-[#F7F4EE] text-[#15181D] hover:bg-[#EFEBE3] border border-transparent",
  inverseOutline:
    "bg-transparent text-[#F7F4EE] border border-[#C4A05E]/70 hover:bg-white/10 hover:border-[#C4A05E]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-6 text-sm",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center gap-2 rounded-[5px] font-medium tracking-tight transition-transform transition-opacity duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${variant === "tertiary" ? "py-1 text-sm" : sizeClasses[size]} ${className}`}
        {...props}
      >
        {loading && (
          <span
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export interface ButtonLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      prefetch={true}
      className={`inline-flex items-center justify-center gap-2 rounded-[5px] font-medium tracking-tight transition-transform transition-opacity duration-150 ease-out ${variantClasses[variant]} ${variant === "tertiary" ? "py-1 text-sm" : sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}
