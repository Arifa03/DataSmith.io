"use client";

import { AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette } from "./CommandPalette";
import { MobileNav } from "./MobileNav";

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <Sidebar />
      <div className="relative flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto scroll-smooth pb-16 md:pb-0">
          <AnimatePresence mode="wait" initial={false}>
            <div key={pathname}>{children}</div>
          </AnimatePresence>
        </main>
        <CommandPalette />
      </div>
      <MobileNav />
    </>
  );
}
