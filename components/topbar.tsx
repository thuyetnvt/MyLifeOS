"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { navItems } from "@/lib/data";
import { LogoutButton } from "@/components/auth-shell";
import { ThemeToggle } from "@/components/theme-toggle";

export function Topbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-panel/90 shadow-[0_10px_35px_rgb(var(--shadow-soft)/0.06)] backdrop-blur-xl lg:hidden">
      <div className="flex h-16 min-w-0 items-center justify-between gap-3 px-4">
        <Link href="/dashboard" className="group flex min-w-0 items-center gap-3 rounded-lg p-1" onClick={() => setMenuOpen(false)}>
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ink text-xs font-bold text-panel shadow-soft transition group-hover:scale-[1.03]">ML</div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">MyLifeOS</p>
            <p className="hidden truncate text-xs text-muted min-[360px]:block">Command center</p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle compact />
          <button
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-10 w-10 place-items-center rounded-md border border-line bg-panel text-ink shadow-sm hover:border-brand/30 hover:bg-canvas"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div className={menuOpen ? "grid grid-rows-[1fr] border-t border-line/80 bg-panel/95 shadow-soft transition-all duration-300 ease-smooth" : "grid grid-rows-[0fr] border-t border-transparent transition-all duration-300 ease-smooth"}>
        <nav className="overflow-hidden px-4">
          <div className="grid gap-1 py-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={
                    active
                      ? "flex items-center gap-3 rounded-md border border-line bg-canvas px-3 py-3 text-sm font-semibold text-ink shadow-soft"
                      : "flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-muted hover:bg-canvas/80 hover:text-ink"
                  }
                >
                  <span className={active ? "grid h-8 w-8 place-items-center rounded-md bg-panel text-brand shadow-sm" : "grid h-8 w-8 place-items-center rounded-md text-muted"}>
                    <Icon className="h-4 w-4" />
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="border-t border-line/80 py-3">
            <LogoutButton />
          </div>
        </nav>
      </div>
    </header>
  );
}