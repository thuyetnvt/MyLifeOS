"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { navItems } from "@/lib/data";
import { LogoutButton } from "@/components/auth-shell";
import { ThemeToggle } from "@/components/theme-toggle";

export function Topbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-panel/95 backdrop-blur lg:hidden">
      <div className="flex h-16 min-w-0 items-center justify-between gap-3 px-4">
        <Link href="/dashboard" className="flex min-w-0 items-center gap-3" onClick={() => setMenuOpen(false)}>
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink text-xs font-bold text-panel">ML</div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">MyLifeOS</p>
            <p className="hidden truncate text-xs text-muted min-[360px]:block">Command center</p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle compact />
          <button aria-label="Open navigation" onClick={() => setMenuOpen((open) => !open)} className="grid h-10 w-10 place-items-center rounded-md border border-line text-ink">
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav className="border-t border-line bg-panel px-4 py-3 shadow-soft">
          <div className="grid gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-muted transition hover:bg-canvas hover:text-ink">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-3 border-t border-line pt-3">
            <LogoutButton />
          </div>
        </nav>
      ) : null}
    </header>
  );
}
