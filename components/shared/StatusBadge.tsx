"use client";

import { cn } from "@/lib/utils";

type StatusBadgeVariant = "success" | "warning" | "error" | "info" | "neutral";

const variantClasses: Record<StatusBadgeVariant, string> = {
  success: "bg-status-successSubtle text-status-success border-status-success/20",
  warning: "bg-status-warningSubtle text-status-warning border-status-warning/20",
  error: "bg-status-errorSubtle text-status-error border-status-error/20",
  info: "bg-accent-subtle text-accent-text border-accent/20",
  neutral:
    "bg-surface-sunken text-ink-secondary border-border-subtle dark:bg-surface-sunken dark:border-white/[0.06]",
};

interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  label: string;
  dot?: boolean;
  className?: string;
}

export function StatusBadge({ variant, label, dot, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium",
        variantClasses[variant],
        className
      )}
    >
      {dot != null && dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            variant === "success" && "bg-status-success",
            variant === "warning" && "bg-status-warning",
            variant === "error" && "bg-status-error",
            variant === "info" && "bg-accent",
            variant === "neutral" && "bg-ink-tertiary"
          )}
        />
      )}
      {label}
    </span>
  );
}
