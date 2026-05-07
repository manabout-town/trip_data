import { forwardRef, type ButtonHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";

type Variant = "primary" | "ghost" | "social";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
}

const base =
  "tap inline-flex items-center justify-center rounded-field text-sm font-bold transition select-none disabled:opacity-60 disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
  primary:
    "bg-v2-blue text-white shadow-raised hover:bg-v2-blueD focus-visible:shadow-focus py-3.5",
  ghost:
    "bg-bg text-ink-mid border border-line hover:bg-bg-light py-3",
  social:
    "bg-white text-ink border border-line shadow-card hover:bg-bg-light py-3.5",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={twMerge(clsx(base, variants[variant], className))}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? "처리 중..." : children}
      </button>
    );
  },
);
Button.displayName = "Button";
