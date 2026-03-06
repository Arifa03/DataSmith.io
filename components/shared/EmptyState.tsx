"use client";

import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
      <div className="mb-4 opacity-[0.15]">
        <Icon size={48} className="text-ink-primary" />
      </div>
      <p className="text-title text-ink-secondary mb-1">{title}</p>
      <p className="text-caption text-ink-tertiary max-w-[240px]">{description}</p>
    </div>
  );
}
