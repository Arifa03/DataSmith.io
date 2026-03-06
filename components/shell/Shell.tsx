"use client";

import { AnimatePresence } from "framer-motion";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette } from "./CommandPalette";
import { MobileNav } from "./MobileNav";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="flex min-h-0 w-full flex-1 flex-col md:flex-row">
        <Sidebar />
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden md:ml-[240px]">
          <Topbar />
          <main className="flex-1 overflow-y-auto scroll-smooth pb-16 md:pb-0">
            <AnimatePresence mode="wait">{children}</AnimatePresence>
          </main>
        </div>
      </div>
      <CommandPalette />
      <MobileNav />
    </>
  );
}
