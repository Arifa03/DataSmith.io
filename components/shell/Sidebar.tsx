"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOOLS } from "@/lib/constants";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="fixed left-0 top-0 z-30 h-screen w-[240px] flex-shrink-0 flex-col border-r border-black/[0.06] bg-white/70 px-3 py-5 backdrop-blur-xl dark:border-white/[0.06] dark:bg-surface-raised/80 hidden md:flex"
      style={{ width: "240px" }}
      aria-label="Main navigation"
    >
      {/* Zone 1: Wordmark */}
      <div className="border-b border-black/[0.06] pb-5 mb-2">
        <div className="flex items-baseline gap-0.5 px-3">
          <span className="text-[20px] font-semibold tracking-tight text-ink-primary">
            DataSmith
          </span>
          <span className="text-[20px] font-light text-accent">.io</span>
        </div>
        <p className="mt-1 px-3 text-label text-ink-tertiary tracking-widest">
          DEVELOPER UTILITIES
        </p>
      </div>

      {/* Zone 2: Navigation */}
      <nav className="flex flex-1 flex-col gap-0.5 pt-4">
        {TOOLS.map((tool) => {
          const isActive = pathname === tool.route;
          return (
            <Link
              key={tool.id}
              href={tool.route}
              className={cn(
                "group flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-[14px] transition-all duration-150",
                isActive
                  ? "relative border border-border-subtle bg-surface-raised text-ink-primary shadow-sm"
                  : "text-ink-secondary hover:bg-surface-base hover:text-ink-primary"
              )}
            >
              {isActive && (
                <span
                  className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r bg-accent"
                  aria-hidden
                />
              )}
              <tool.icon
                size={15}
                className={cn(
                  "flex-shrink-0 transition-colors",
                  isActive ? "text-accent" : "text-ink-tertiary group-hover:text-ink-secondary"
                )}
              />
              <span className="flex-1 font-medium">{tool.label}</span>
              <kbd
                className={cn(
                  "rounded-[4px] border border-border-subtle bg-surface-base px-1.5 py-0.5 text-[10px] font-mono text-ink-tertiary transition-opacity duration-150",
                  isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                )}
              >
                {tool.shortcut}
              </kbd>
            </Link>
          );
        })}
      </nav>

      {/* Zone 3: Quick search */}
      <div className="mt-auto border-t border-black/[0.06] pt-4">
        <button
          type="button"
          id="command-palette-trigger"
          onClick={() => {
            if (typeof window !== "undefined") {
              window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
            }
          }}
          className="group flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-[13px] text-ink-tertiary transition-all duration-150 hover:bg-surface-base hover:text-ink-secondary"
        >
          <Search size={14} />
          <span className="flex-1">Quick search…</span>
          <kbd className="rounded-[4px] border border-border-subtle bg-surface-base px-1.5 py-0.5 text-[10px] font-mono text-ink-tertiary">
            ⌘K
          </kbd>
        </button>
      </div>
    </aside>
  );
}
