import { CalendarDays, ListFilter, Plus } from "lucide-react";
import { EmptyState } from "@/components/status-state";
import { focusTasks } from "@/lib/data";

export default function TasksPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Tasks</h1>
          <p className="mt-2 text-sm text-muted">Plan work by priority, deadline, and energy.</p>
        </div>
        <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 sm:w-auto text-sm font-semibold text-panel"><Plus className="h-4 w-4" /> Add task</button>
      </header>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {['All', 'Today', 'Upcoming', 'Overdue', 'Completed'].map((filter) => (
          <button key={filter} className="shrink-0 rounded-md border border-line bg-panel px-3 py-2 text-sm font-medium text-muted">{filter}</button>
        ))}
      </div>
      <section className="rounded-lg border border-line bg-panel shadow-soft">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-semibold text-ink">Priority Queue</h2>
          <ListFilter className="h-5 w-5 text-muted" />
        </div>
        <div className="divide-y divide-line">
          {focusTasks.map((task) => (
            <article key={task.title} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-ink">{task.title}</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-muted"><CalendarDays className="h-4 w-4" /> {task.deadline}</p>
              </div>
              <span className="w-fit rounded-md bg-canvas px-3 py-1 text-xs font-semibold text-ink">{task.priority}</span>
            </article>
          ))}
        </div>
      </section>
      <div className="mt-6">
        <EmptyState title="No overdue tasks" message="You are clear right now. When deadlines slip, they will appear here with the highest priority." />
      </div>
    </div>
  );
}

