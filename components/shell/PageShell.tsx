"use client";

import type { LucideIcon } from "lucide-react";
import { HelpCircle, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PageShellProps {
  toolNumber: string;
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
  helpContent?: React.ReactNode;
}

export function PageShell({
  toolNumber,
  icon: Icon,
  title,
  description,
  children,
  helpContent,
}: PageShellProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="mx-auto min-h-screen max-w-[1280px] px-8 py-12"
    >
      <header className="mb-10">
        <div className="mb-3 flex items-center gap-2">
          <Icon size={14} className="text-accent" />
          <span className="text-label text-accent tracking-widest">
            Tool {toolNumber}
          </span>
        </div>
        <h1 className="text-headline text-ink-primary mb-2">{title}</h1>
        <p className="text-body max-w-[560px] leading-relaxed text-ink-secondary">
          {description}
        </p>
      </header>

      <div className="overflow-hidden rounded-[16px] border border-border-subtle bg-surface-raised shadow-sm dark:border-white/[0.06] dark:bg-surface-raised">
        {children}
      </div>

      {helpContent != null && (
        <details className="group mt-6" open={false}>
          <summary className="flex list-none cursor-pointer select-none items-center gap-2 text-[13px] text-ink-tertiary transition-colors hover:text-ink-secondary">
            <HelpCircle size={13} />
            How to use this tool
            <ChevronDown
              size={12}
              className="ml-auto transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="mt-4 rounded-[12px] border border-border-subtle bg-surface-base p-5 text-body text-ink-secondary dark:border-white/[0.06] dark:bg-surface-sunken">
            {helpContent}
          </div>
        </details>
      )}
    </motion.div>
  );
}
