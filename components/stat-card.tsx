import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  color?: string;
};

export function StatCard({ label, value, detail, icon: Icon, color = "text-brand" }: StatCardProps) {
  return (
    <section className="group relative overflow-hidden rounded-lg border border-line/80 bg-panel p-5 shadow-soft transition duration-200 ease-smooth hover:-translate-y-1 hover:border-brand/20 hover:shadow-lift">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand/10 blur-2xl transition group-hover:bg-brand/20" />
      <div className="relative mb-5 flex items-center justify-between gap-4">
        <p className="min-w-0 text-sm font-medium text-muted">{label}</p>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-canvas/70 shadow-sm transition group-hover:scale-105 group-hover:bg-panel">
          <Icon className={`h-5 w-5 ${color}`} />
        </span>
      </div>
      <p className="relative text-2xl font-semibold tracking-normal text-ink">{value}</p>
      <p className="relative mt-1 text-sm leading-6 text-muted">{detail}</p>
    </section>
  );
}