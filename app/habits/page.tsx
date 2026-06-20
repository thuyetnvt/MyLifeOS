import { Plus } from "lucide-react";
import { EmptyState } from "@/components/status-state";
import { habits } from "@/lib/data";

export default function HabitsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Habits</h1>
          <p className="mt-2 text-sm text-muted">Build streaks for code, gym, sleep, reading, and money discipline.</p>
        </div>
        <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 sm:w-auto text-sm font-semibold text-panel"><Plus className="h-4 w-4" /> Add habit</button>
      </header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {habits.map((habit) => {
          const Icon = habit.icon;
          return (
            <article key={habit.name} className="rounded-lg border border-line bg-panel p-5 shadow-soft">
              <Icon className="h-6 w-6 text-brand" />
              <h2 className="mt-5 text-lg font-semibold text-ink">{habit.name}</h2>
              <p className="mt-1 text-sm text-muted">{habit.streak}</p>
              <button className="mt-5 h-10 w-full rounded-md border border-line text-sm font-semibold text-ink">{habit.done ? "Checked in" : "Check in"}</button>
            </article>
          );
        })}
      </section>
      <section className="mt-6 rounded-lg border border-line bg-panel p-5 shadow-soft sm:p-6">
        <h2 className="text-lg font-semibold text-ink">Monthly Heatmap</h2>
        <div className="mt-5 grid grid-cols-[repeat(7,minmax(0,1fr))] gap-2 sm:grid-cols-[repeat(14,minmax(0,1fr))]">
          {Array.from({ length: 42 }).map((_, index) => (
            <div key={index} className={`h-5 rounded ${index % 5 === 0 ? "bg-mint" : index % 3 === 0 ? "bg-brand" : "bg-canvas"}`} />
          ))}
        </div>
      </section>
      <div className="mt-6">
        <EmptyState title="No missed habits today" message="Missed check-ins will appear here so you can recover streaks before the day closes." />
      </div>
    </div>
  );
}

