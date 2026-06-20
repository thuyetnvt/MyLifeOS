import Link from "next/link";
import { navItems } from "@/lib/data";
import { LogoutButton } from "@/components/auth-shell";
import { ThemeToggle } from "@/components/theme-toggle";

export function Sidebar() {
  return (
    <aside className="hidden min-h-screen w-72 border-r border-line bg-panel px-5 py-6 lg:flex lg:flex-col">
      <Link href="/dashboard" className="mb-8 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-ink text-sm font-bold text-panel">ML</div>
        <div>
          <p className="text-base font-semibold text-ink">MyLifeOS</p>
          <p className="text-xs text-muted">Personal command center</p>
        </div>
      </Link>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-canvas hover:text-ink">
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        <LogoutButton />
        <ThemeToggle />
      </div>
    </aside>
  );
}
