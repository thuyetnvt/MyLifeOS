import { Plus } from "lucide-react";
import { habits } from "@/lib/data";

export default function HabitsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-ink">Habits</h1>
          <p className="mt-2 text-sm text-muted">Build streaks for code, gym, sleep, reading, and money discipline.</p>
        </div>
        <button className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white"><Plus className="h-4 w-4" /> Add habit</button>
      </header>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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
      <section className="mt-6 rounded-lg border border-line bg-panel p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-ink">Monthly Heatmap</h2>
        <div className="mt-5 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-2">
          {Array.from({ length: 42 }).map((_, index) => (
            <div key={index} className={`h-5 rounded ${index % 5 === 0 ? "bg-mint" : index % 3 === 0 ? "bg-brand" : "bg-canvas"}`} />
          ))}
        </div>
      </section>
    </div>
  );
}
