"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOOLS } from "@/lib/constants";
import { Home } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 flex h-16 items-center justify-around border-t border-border-subtle bg-white/70 backdrop-blur-xl dark:border-white/[0.06] dark:bg-surface-raised/80 md:hidden"
      aria-label="Tool navigation"
    >
      <Link
        href="/"
        className={cn(
          "flex flex-col items-center gap-0.5 py-2 px-3 text-[10px] font-medium transition-colors",
          pathname === "/" ? "text-accent" : "text-ink-tertiary"
        )}
        aria-label="Home"
      >
        <Home size={20} />
        <span>Home</span>
      </Link>
      {TOOLS.map((tool) => {
        const isActive = pathname === tool.route;
        return (
          <Link
            key={tool.id}
            href={tool.route}
            className={cn(
              "flex flex-col items-center gap-0.5 py-2 px-2 text-[10px] font-medium transition-colors",
              isActive ? "text-accent" : "text-ink-tertiary"
            )}
            aria-label={tool.label}
          >
            <tool.icon size={20} />
            <span className="truncate max-w-[56px]">{tool.label.split(" ")[0]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
