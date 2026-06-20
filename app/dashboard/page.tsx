import { ArrowRight, BrainCircuit, Plus } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { dashboardStats, focusTasks, habits, spendingCategories } from "@/lib/data";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-6 lg:px-8">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-brand">AI Personal Dashboard</p>
          <h1 className="mt-1 text-3xl font-semibold text-ink">Good evening, Thuyet</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">Your day has 5 active tasks, one finance warning, and a 12-day code learning streak.</p>
        </div>
        <button className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white">
          <Plus className="h-4 w-4" />
          Quick add
        </button>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-lg border border-line bg-panel p-6 shadow-soft">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-ink">Today&apos;s Focus</h2>
              <p className="text-sm text-muted">Sorted by urgency and priority score.</p>
            </div>
            <ArrowRight className="h-5 w-5 text-muted" />
          </div>
          <div className="space-y-3">
            {focusTasks.map((task) => (
              <div key={task.title} className="flex items-center justify-between rounded-md border border-line px-4 py-3">
                <div>
                  <p className="font-medium text-ink">{task.title}</p>
                  <p className="mt-1 text-sm text-muted">{task.deadline}</p>
                </div>
                <span className="rounded-md bg-canvas px-3 py-1 text-xs font-semibold text-ink">{task.priority}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-line bg-ink p-6 text-white shadow-soft">
          <div className="mb-4 flex items-center gap-3">
            <BrainCircuit className="h-5 w-5 text-mint" />
            <h2 className="text-lg font-semibold">AI Daily Brief</h2>
          </div>
          <p className="text-sm leading-6 text-slate-200">Focus on the backend API review first. Spending is close to the monthly budget, mostly from food and study. Keep the code habit streak alive with one 45-minute session tonight.</p>
          <button className="mt-5 h-10 rounded-md bg-white px-4 text-sm font-semibold text-ink">Generate new brief</button>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-line bg-panel p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-ink">Spending by Category</h2>
          <div className="mt-5 space-y-4">
            {spendingCategories.map((category) => (
              <div key={category.name}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-ink">{category.name}</span>
                  <span className="text-muted">{category.amount}</span>
                </div>
                <div className="h-2 rounded-full bg-canvas">
                  <div className="h-2 rounded-full bg-brand" style={{ width: `${category.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-line bg-panel p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-ink">Habit Check-in</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {habits.map((habit) => {
              const Icon = habit.icon;
              return (
                <div key={habit.name} className="rounded-md border border-line p-4">
                  <div className="flex items-center justify-between">
                    <Icon className="h-5 w-5 text-brand" />
                    <span className={habit.done ? "text-xs font-semibold text-mint" : "text-xs font-semibold text-muted"}>{habit.done ? "Done" : "Pending"}</span>
                  </div>
                  <p className="mt-4 font-semibold text-ink">{habit.name}</p>
                  <p className="mt-1 text-sm text-muted">{habit.streak}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
