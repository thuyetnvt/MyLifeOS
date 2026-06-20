import { CalendarDays, ListFilter, Plus } from "lucide-react";
import { focusTasks } from "@/lib/data";

export default function TasksPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-ink">Tasks</h1>
          <p className="mt-2 text-sm text-muted">Plan work by priority, deadline, and energy.</p>
        </div>
        <button className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white"><Plus className="h-4 w-4" /> Add task</button>
      </header>
      <div className="mb-4 flex flex-wrap gap-2">
        {['All', 'Today', 'Upcoming', 'Overdue', 'Completed'].map((filter) => (
          <button key={filter} className="rounded-md border border-line bg-panel px-3 py-2 text-sm font-medium text-muted">{filter}</button>
        ))}
      </div>
      <section className="rounded-lg border border-line bg-panel shadow-soft">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-semibold text-ink">Priority Queue</h2>
          <ListFilter className="h-5 w-5 text-muted" />
        </div>
        <div className="divide-y divide-line">
          {focusTasks.map((task) => (
            <article key={task.title} className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="font-medium text-ink">{task.title}</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-muted"><CalendarDays className="h-4 w-4" /> {task.deadline}</p>
              </div>
              <span className="rounded-md bg-canvas px-3 py-1 text-xs font-semibold text-ink">{task.priority}</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
