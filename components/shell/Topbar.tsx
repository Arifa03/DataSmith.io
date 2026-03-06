"use client";

import { usePathname } from "next/navigation";
import { getToolByRoute } from "@/lib/constants";
import { ChevronRight, ExternalLink, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export function Topbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const activeTool = getToolByRoute(pathname);
  const activeToolName = activeTool?.label ?? "Home";

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-black/[0.06] bg-white/70 px-8 backdrop-blur-xl dark:border-white/[0.06] dark:bg-surface-raised/80">
      <nav className="flex items-center gap-1.5 text-[13px]">
        <span className="text-ink-tertiary">DataSmith</span>
        <ChevronRight size={12} className="text-ink-disabled" />
        <span className="font-medium text-ink-primary">{activeToolName}</span>
      </nav>

      <div className="flex-1" />

      <div className="flex items-center gap-1">
        <a
          href="https://github.com/datasmith-io"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-center justify-center rounded-[8px] p-2 text-ink-secondary",
            "hover:bg-surface-base hover:text-ink-primary transition-colors duration-150"
          )}
          aria-label="GitHub"
        >
          <ExternalLink size={16} />
        </a>
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className={cn(
            "flex items-center justify-center rounded-[8px] p-2 text-ink-secondary",
            "hover:bg-surface-base hover:text-ink-primary transition-colors duration-150"
          )}
          aria-label="Toggle theme"
        >
          <Sun size={16} className="dark:hidden" />
          <Moon size={16} className="hidden dark:block" />
        </button>
        <div className="mx-1 h-4 w-px bg-border-default" />
        <a
          href="mailto:feedback@datasmith.io"
          className="rounded-[8px] px-3 py-2 text-[13px] text-ink-secondary hover:bg-surface-base hover:text-ink-primary transition-colors duration-150"
        >
          Feedback
        </a>
      </div>
    </header>
  );
}
