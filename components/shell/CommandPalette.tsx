"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TOOLS } from "@/lib/constants";
import { useTheme } from "next-themes";
import {
  Search,
  Sun,
  Moon,
  Copy,
  Trash2,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const close = useCallback(() => {
    setOpen(false);
    setSearch("");
    setTimeout(() => document.getElementById("command-palette-trigger")?.focus(), 0);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (e.key === "Escape") {
        close();
        return;
      }
      if (open) return;
      const num = e.key === "1" || e.key === "2" || e.key === "3" || e.key === "4" || e.key === "5"
        ? parseInt(e.key, 10)
        : 0;
      if (num >= 1 && num <= 5 && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        const tool = TOOLS[num - 1];
        if (tool) router.push(tool.route);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, close, router]);

  const handleSelectTool = (route: string) => {
    router.push(route);
    close();
  };

  const filteredTools = search.trim()
    ? TOOLS.filter(
        (t) =>
          t.label.toLowerCase().includes(search.toLowerCase()) ||
          t.id.toLowerCase().includes(search.toLowerCase())
      )
    : TOOLS;

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="mx-auto mt-[20vh] max-w-[560px] rounded-[20px] border border-border-subtle bg-surface-raised shadow-lg dark:border-white/[0.06] dark:bg-surface-raised"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-border-subtle p-2 dark:border-white/[0.06]">
          <div className="flex items-center gap-2 rounded-[8px] bg-surface-base px-3 py-2 dark:bg-surface-sunken">
            <Search size={16} className="text-ink-tertiary" />
            <input
              type="text"
              placeholder="Search tools or actions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-[14px] text-ink-primary placeholder:text-ink-tertiary focus:outline-none"
              autoFocus
            />
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          <div className="mb-2 px-2 text-label text-ink-tertiary">TOOLS</div>
          <div className="flex flex-col gap-0.5">
            {filteredTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => handleSelectTool(tool.route)}
                className="flex items-center gap-3 rounded-[8px] py-2.5 px-3 text-left text-[14px] text-ink-primary hover:bg-surface-base dark:hover:bg-surface-sunken"
              >
                <tool.icon size={15} className="text-ink-tertiary" />
                <span className="flex-1">{tool.label}</span>
                <kbd className="text-[10px] font-mono text-ink-tertiary">{tool.shortcut}</kbd>
              </button>
            ))}
          </div>
          <div className="my-2 h-px bg-border-subtle" />
          <div className="mb-2 px-2 text-label text-ink-tertiary">ACTIONS</div>
          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => {
                setTheme(theme === "dark" ? "light" : "dark");
                close();
              }}
              className="flex items-center gap-3 rounded-[8px] py-2.5 px-3 text-left text-[14px] text-ink-primary hover:bg-surface-base dark:hover:bg-surface-sunken"
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              <span>Toggle dark mode</span>
            </button>
            <button
              type="button"
              onClick={close}
              className="flex items-center gap-3 rounded-[8px] py-2.5 px-3 text-left text-[14px] text-ink-primary hover:bg-surface-base dark:hover:bg-surface-sunken"
            >
              <Copy size={15} className="text-ink-tertiary" />
              <span>Copy current output</span>
            </button>
            <button
              type="button"
              onClick={close}
              className="flex items-center gap-3 rounded-[8px] py-2.5 px-3 text-left text-[14px] text-ink-primary hover:bg-surface-base dark:hover:bg-surface-sunken"
            >
              <Trash2 size={15} className="text-ink-tertiary" />
              <span>Clear current tool</span>
            </button>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                close();
              }}
              className="flex items-center gap-3 rounded-[8px] py-2.5 px-3 text-left text-[14px] text-ink-primary hover:bg-surface-base dark:hover:bg-surface-sunken"
            >
              <BookOpen size={15} className="text-ink-tertiary" />
              <span>Open documentation</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
