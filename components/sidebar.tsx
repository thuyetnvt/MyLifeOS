"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/lib/data";
import { LogoutButton } from "@/components/auth-shell";
import { ThemeToggle } from "@/components/theme-toggle";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden min-h-screen w-72 border-r border-line/80 bg-panel/92 px-5 py-6 shadow-[8px_0_40px_rgb(var(--shadow-soft)/0.04)] backdrop-blur-xl lg:flex lg:flex-col">
      <Link href="/dashboard" className="mb-8 flex items-center gap-3 rounded-lg p-1 hover:bg-canvas/70">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-ink text-sm font-bold text-panel shadow-soft">ML</div>
        <div>
          <p className="text-base font-semibold text-ink">MyLifeOS</p>
          <p className="text-xs text-muted">Trung tâm điều hành cá nhân</p>
        </div>
      </Link>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                active
                  ? "group flex items-center gap-3 rounded-md border border-line bg-canvas px-3 py-2.5 text-sm font-semibold text-ink shadow-soft"
                  : "group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted hover:bg-canvas/80 hover:text-ink"
              }
            >
              <span className={active ? "grid h-7 w-7 place-items-center rounded-md bg-panel text-brand shadow-sm" : "grid h-7 w-7 place-items-center rounded-md text-muted group-hover:bg-panel group-hover:text-brand"}>
                <Icon className="h-4 w-4" />
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        <div className="rounded-lg border border-line bg-canvas/50 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Chế độ tập trung</p>
          <p className="mt-1 text-sm font-medium text-ink">Giữ hôm nay thật gọn.</p>
        </div>
        <LogoutButton />
        <ThemeToggle />
      </div>
    </aside>
  );
}
