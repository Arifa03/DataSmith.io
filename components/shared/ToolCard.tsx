"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Tool } from "@/lib/constants";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ToolCardProps {
  tool: Tool;
  index: number;
}

export function ToolCard({ tool, index }: ToolCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3, ease: "easeOut" }}
    >
      <Link href={tool.route}>
        <div
          className={cn(
            "group flex h-full cursor-pointer flex-col rounded-[16px] border border-border-subtle bg-surface-raised p-6 shadow-xs transition-all duration-200 ease-out",
            "hover:border-border-default hover:shadow-md dark:border-white/[0.06] dark:hover:border-white/[0.1]"
          )}
        >
          <div className="mb-4 flex items-start justify-between">
            <div className="rounded-[10px] bg-accent-subtle p-2.5">
              <tool.icon size={18} className="text-accent" />
            </div>
            <kbd className="rounded-[4px] border border-border-subtle bg-surface-base px-1.5 py-0.5 text-[10px] font-mono text-ink-tertiary dark:bg-surface-sunken dark:border-white/[0.06]">
              {tool.shortcut}
            </kbd>
          </div>
          <h3 className="text-title text-ink-primary mb-1.5">{tool.label}</h3>
          <p className="text-body mb-4 text-[13px] leading-relaxed text-ink-secondary">
            {tool.description}
          </p>
          <div className="mt-auto flex items-center gap-1 text-[13px] font-medium text-accent transition-all group-hover:gap-1.5">
            Open tool
            <ArrowRight
              size={13}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
