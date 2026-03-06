"use client";

import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { TOOLS } from "@/lib/constants";
import { ToolCard } from "@/components/shared/ToolCard";

export default function HomePage() {
  const openCommandPalette = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
    }
  };

  return (
    <main className="min-h-screen px-8">
      <section className="mx-auto max-w-[800px] py-24 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent-subtle px-3 py-1.5">
          <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
          <span className="text-label text-accent-text">All tools run locally — zero data sent</span>
        </div>
        <h1 className="text-display text-ink-primary mb-5">
          Your data,
          <br />
          <span className="font-light text-ink-secondary">precisely handled.</span>
        </h1>
        <p className="text-body text-ink-secondary mb-10 mx-auto max-w-[480px]">
          Five essential data utilities for developers, engineers, and analysts. No sign-up. No
          servers. Every operation runs in your browser.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/tools/converter">
            <button
              type="button"
              className="rounded-[8px] bg-accent px-6 py-3 text-[15px] font-medium text-white shadow-sm transition-all duration-200 ease-out hover:bg-accent-hover active:scale-[0.98] active:bg-accent-pressed"
            >
              Open a Tool
              <ArrowRight size={15} className="ml-2 inline" />
            </button>
          </Link>
          <button
            type="button"
            onClick={openCommandPalette}
            className="flex items-center rounded-[8px] border border-border-default bg-surface-raised px-5 py-3 text-[15px] font-medium text-ink-primary transition-all duration-200 ease-out hover:bg-surface-base hover:border-border-strong active:scale-[0.98] dark:border-white/[0.1] dark:bg-surface-raised dark:hover:bg-surface-sunken"
          >
            <Search size={14} className="mr-2" />
            Search tools
            <kbd className="ml-2 text-[11px] font-mono text-ink-tertiary">⌘K</kbd>
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] pb-24">
        <p className="text-label text-ink-tertiary mb-6 tracking-widest">AVAILABLE TOOLS</p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool, index) => (
            <ToolCard key={tool.id} tool={tool} index={index} />
          ))}
        </div>
      </section>

      <footer className="border-t border-border-subtle py-8 text-center dark:border-white/[0.06]">
        <p className="text-caption text-ink-tertiary">
          Client-side processing · No data retention · Open source · Built for developers
        </p>
      </footer>
    </main>
  );
}
