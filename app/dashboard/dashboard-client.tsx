"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgeDollarSign, BrainCircuit, CalendarCheck, CheckCircle2, Clock3, FileText, Flame, Plus, WalletCards } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { EmptyState, LoadingState } from "@/components/status-state";
import { supabase } from "@/lib/supabase";
import type { Tables } from "@/lib/database.types";

type Task = Tables<"tasks">;
type Transaction = Tables<"transactions">;
type Habit = Tables<"habits">;
type HabitLog = Tables<"habit_logs">;
type Note = Tables<"notes">;
type Document = Tables<"documents">;
type QuickAddType = "task" | "expense" | "habit" | "note";

type DashboardData = {
  tasks: Task[];
  transactions: Transaction[];
  habits: Habit[];
  habitLogs: HabitLog[];
  notes: Note[];
  documents: Document[];
};

const emptyDashboardData: DashboardData = {
  tasks: [],
  transactions: [],
  habits: [],
  habitLogs: [],
  notes: [],
  documents: []
};

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 0
});

function isToday(value: string | null) {
  if (!value) return false;
  const date = new Date(value);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
}

function isThisMonth(value: string) {
  const date = new Date(value);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

function formatVnd(amount: number) {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(amount % 1000000 === 0 ? 0 : 1)}M VND`;
  if (amount >= 1000) return `${currencyFormatter.format(Math.round(amount / 1000))}K VND`;
  return `${currencyFormatter.format(amount)} VND`;
}

function priorityRank(priority: Task["priority"]) {
  if (priority === "high") return 3;
  if (priority === "medium") return 2;
  return 1;
}

function sortTasks(tasks: Task[]) {
  return [...tasks].sort((a, b) => {
    const aDeadline = a.deadline ? new Date(a.deadline).getTime() : Number.MAX_SAFE_INTEGER;
    const bDeadline = b.deadline ? new Date(b.deadline).getTime() : Number.MAX_SAFE_INTEGER;
    if (aDeadline !== bDeadline) return aDeadline - bDeadline;
    return priorityRank(b.priority) - priorityRank(a.priority);
  });
}

function computeHabitStreak(habit: Habit, logs: HabitLog[]) {
  const completedDates = new Set(
    logs
      .filter((log) => log.habit_id === habit.id && log.completed)
      .map((log) => log.date)
  );
  let streak = 0;
  const cursor = new Date();

  for (let index = 0; index < 365; index += 1) {
    const key = cursor.toISOString().slice(0, 10);
    if (!completedDates.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function buildSpendingCategories(transactions: Transaction[]) {
  const expenses = transactions.filter((transaction) => transaction.type === "expense" && isThisMonth(transaction.transaction_date));
  const total = expenses.reduce((sum, transaction) => sum + Number(transaction.amount), 0);
  const grouped = expenses.reduce<Record<string, number>>((acc, transaction) => {
    acc[transaction.category] = (acc[transaction.category] ?? 0) + Number(transaction.amount);
    return acc;
  }, {});

  return Object.entries(grouped)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, amount]) => ({
      name,
      amount: formatVnd(amount),
      percent: total > 0 ? Math.max(6, Math.round((amount / total) * 100)) : 0
    }));
}

export function DashboardClient() {
  const [data, setData] = useState<DashboardData>(emptyDashboardData);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<QuickAddType>("task");
  const [quickAddMessage, setQuickAddMessage] = useState("");
  const [brief, setBrief] = useState("Generate a brief after your first sync.");
  const [briefLoading, setBriefLoading] = useState(false);

  async function loadDashboardData() {
    if (!supabase) return;

    setLoading(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const currentUserId = sessionData.session?.user.id ?? null;
    setUserId(currentUserId);

    if (!currentUserId) {
      setLoading(false);
      return;
    }

    const [tasksResult, transactionsResult, habitsResult, habitLogsResult, notesResult, documentsResult] = await Promise.all([
      supabase.from("tasks").select("*").order("deadline", { ascending: true, nullsFirst: false }).limit(8),
      supabase.from("transactions").select("*").order("transaction_date", { ascending: false }).limit(60),
      supabase.from("habits").select("*").order("created_at", { ascending: false }).limit(8),
      supabase.from("habit_logs").select("*").order("date", { ascending: false }).limit(120),
      supabase.from("notes").select("*").order("created_at", { ascending: false }).limit(8),
      supabase.from("documents").select("*").order("created_at", { ascending: false }).limit(8)
    ]);

    setData({
      tasks: tasksResult.data ?? [],
      transactions: transactionsResult.data ?? [],
      habits: habitsResult.data ?? [],
      habitLogs: habitLogsResult.data ?? [],
      notes: notesResult.data ?? [],
      documents: documentsResult.data ?? []
    });
    setLoading(false);
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  const summary = useMemo(() => {
    const activeTasks = data.tasks.filter((task) => task.status !== "done");
    const todayTasks = activeTasks.filter((task) => isToday(task.deadline));
    const monthlyExpenses = data.transactions
      .filter((transaction) => transaction.type === "expense" && isThisMonth(transaction.transaction_date))
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0);
    const habitStreaks = data.habits.map((habit) => ({ habit, streak: computeHabitStreak(habit, data.habitLogs) }));
    const bestHabit = habitStreaks.sort((a, b) => b.streak - a.streak)[0];
    const processedDocs = data.notes.length + data.documents.length;

    return {
      activeTasks,
      todayTasks,
      monthlyExpenses,
      bestHabit,
      processedDocs,
      spendingCategories: buildSpendingCategories(data.transactions)
    };
  }, [data]);

  const stats = [
    { label: "Today's focus", value: `${summary.todayTasks.length} tasks`, detail: `${summary.activeTasks.length} active tasks total`, icon: Clock3, color: "text-brand" },
    { label: "Monthly spend", value: formatVnd(summary.monthlyExpenses), detail: "Tracked expenses this month", icon: BadgeDollarSign, color: "text-coral" },
    { label: "Habit streak", value: `${summary.bestHabit?.streak ?? 0} days`, detail: summary.bestHabit?.habit.name ?? "No habits yet", icon: Flame, color: "text-amber" },
    { label: "Notes processed", value: `${summary.processedDocs} items`, detail: `${data.notes.length} notes, ${data.documents.length} documents`, icon: FileText, color: "text-mint" }
  ];

  async function handleQuickAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId) return;

    const form = new FormData(event.currentTarget);
    setQuickAddMessage("");

    if (quickAddType === "task") {
      const title = String(form.get("title") ?? "").trim();
      if (!title) return;
      const deadline = String(form.get("deadline") ?? "");
      await supabase.from("tasks").insert({
        user_id: userId,
        title,
        priority: String(form.get("priority") ?? "medium") as Task["priority"],
        deadline: deadline ? new Date(deadline).toISOString() : null,
        category: String(form.get("category") ?? "General")
      });
    }

    if (quickAddType === "expense") {
      const amount = Number(form.get("amount") ?? 0);
      if (!amount) return;
      await supabase.from("transactions").insert({
        user_id: userId,
        type: "expense",
        amount,
        category: String(form.get("category") ?? "Other"),
        note: String(form.get("note") ?? ""),
        transaction_date: String(form.get("date") ?? new Date().toISOString().slice(0, 10))
      });
    }

    if (quickAddType === "habit") {
      const name = String(form.get("name") ?? "").trim();
      if (!name) return;
      await supabase.from("habits").insert({
        user_id: userId,
        name,
        color: String(form.get("color") ?? "#2563EB"),
        target_frequency: String(form.get("target_frequency") ?? "daily") as Habit["target_frequency"]
      });
    }

    if (quickAddType === "note") {
      const title = String(form.get("title") ?? "").trim();
      if (!title) return;
      await supabase.from("notes").insert({
        user_id: userId,
        title,
        content: String(form.get("content") ?? ""),
        tags: String(form.get("tags") ?? "").split(",").map((tag) => tag.trim()).filter(Boolean)
      });
    }

    setQuickAddMessage("Added. Dashboard refreshed.");
    event.currentTarget.reset();
    await loadDashboardData();
  }

  async function generateBrief() {
    setBriefLoading(true);
    const response = await fetch("/api/daily-brief", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tasks: summary.activeTasks.slice(0, 5).map((task) => ({ title: task.title, priority: task.priority, deadline: task.deadline })),
        monthlyExpenses: summary.monthlyExpenses,
        bestHabit: summary.bestHabit ? { name: summary.bestHabit.habit.name, streak: summary.bestHabit.streak } : null,
        notesCount: data.notes.length,
        documentsCount: data.documents.length
      })
    });
    const result = (await response.json()) as { brief?: string };
    setBrief(result.brief ?? "No brief generated yet.");
    setBriefLoading(false);
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
        <LoadingState title="Loading dashboard" message="Reading your tasks, finance, habits, and notes from Supabase." />
      </div>
    );
  }

  const focusTasks = sortTasks(summary.activeTasks).slice(0, 4);
  const habitCards = data.habits.slice(0, 4).map((habit) => ({ habit, streak: computeHabitStreak(habit, data.habitLogs) }));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-brand">AI Personal Dashboard</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink sm:text-3xl">Good evening</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">Your dashboard is connected to Supabase and ready for daily tracking.</p>
        </div>
        <button onClick={() => setQuickAddOpen(true)} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-panel sm:w-auto">
          <Plus className="h-4 w-4" />
          Quick add
        </button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">Today&apos;s Focus</h2>
              <p className="text-sm text-muted">Sorted by urgency and priority.</p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-muted" />
          </div>
          {focusTasks.length ? (
            <div className="space-y-3">
              {focusTasks.map((task) => (
                <div key={task.id} className="flex flex-col gap-3 rounded-md border border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-ink">{task.title}</p>
                    <p className="mt-1 text-sm text-muted">{task.deadline ? new Date(task.deadline).toLocaleString() : "No deadline"}</p>
                  </div>
                  <span className="w-fit rounded-md bg-canvas px-3 py-1 text-xs font-semibold text-ink">{task.priority}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No active tasks" message="Use Quick add to create your first focus task." icon={CheckCircle2} />
          )}
        </div>

        <div className="rounded-lg border border-line bg-ink p-5 text-panel shadow-soft sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <BrainCircuit className="h-5 w-5 text-mint" />
            <h2 className="text-lg font-semibold">AI Daily Brief</h2>
          </div>
          <p className="text-sm leading-6 text-panel/80">{brief}</p>
          <button onClick={generateBrief} disabled={briefLoading} className="mt-5 h-10 rounded-md bg-panel px-4 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-70">
            {briefLoading ? "Generating" : "Generate new brief"}
          </button>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Spending by Category</h2>
          {summary.spendingCategories.length ? (
            <div className="mt-5 space-y-4">
              {summary.spendingCategories.map((category) => (
                <div key={category.name}>
                  <div className="mb-2 flex justify-between gap-4 text-sm">
                    <span className="font-medium text-ink">{category.name}</span>
                    <span className="text-muted">{category.amount}</span>
                  </div>
                  <div className="h-2 rounded-full bg-canvas">
                    <div className="h-2 rounded-full bg-brand" style={{ width: `${category.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No expenses this month" message="Add an expense to start seeing category analytics." icon={WalletCards} />
          )}
        </div>

        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Habit Check-in</h2>
          {habitCards.length ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {habitCards.map(({ habit, streak }) => (
                <div key={habit.id} className="rounded-md border border-line p-4">
                  <div className="flex items-center justify-between">
                    <CalendarCheck className="h-5 w-5 text-brand" />
                    <span className="text-xs font-semibold text-mint">{habit.target_frequency}</span>
                  </div>
                  <p className="mt-4 font-semibold text-ink">{habit.name}</p>
                  <p className="mt-1 text-sm text-muted">{streak} day streak</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No habits yet" message="Create a habit with Quick add to start tracking streaks." icon={Flame} />
          )}
        </div>
      </section>

      {quickAddOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 px-4">
          <div className="w-full max-w-xl rounded-lg border border-line bg-panel p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-ink">Quick add</h2>
                <p className="text-sm text-muted">Create dashboard data without leaving this page.</p>
              </div>
              <button onClick={() => setQuickAddOpen(false)} className="h-9 rounded-md border border-line px-3 text-sm font-semibold text-ink">Close</button>
            </div>

            <div className="mb-4 grid grid-cols-4 gap-2">
              {(["task", "expense", "habit", "note"] as QuickAddType[]).map((type) => (
                <button key={type} onClick={() => setQuickAddType(type)} className={quickAddType === type ? "rounded-md bg-ink px-3 py-2 text-sm font-semibold text-panel" : "rounded-md border border-line px-3 py-2 text-sm font-semibold text-ink"}>
                  {type}
                </button>
              ))}
            </div>

            <form onSubmit={handleQuickAdd} className="space-y-3">
              {quickAddType === "task" ? <TaskFields /> : null}
              {quickAddType === "expense" ? <ExpenseFields /> : null}
              {quickAddType === "habit" ? <HabitFields /> : null}
              {quickAddType === "note" ? <NoteFields /> : null}
              {quickAddMessage ? <p className="rounded-md bg-canvas p-3 text-sm text-mint">{quickAddMessage}</p> : null}
              <button className="h-10 w-full rounded-md bg-ink px-4 text-sm font-semibold text-panel">Add {quickAddType}</button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Field({ label, name, type = "text", required = false }: { label: string; name: string; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <input name={name} type={type} required={required} className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" />
    </label>
  );
}

function TaskFields() {
  return (
    <>
      <Field label="Title" name="title" required />
      <Field label="Deadline" name="deadline" type="datetime-local" />
      <Field label="Category" name="category" />
      <label className="block">
        <span className="text-sm font-medium text-ink">Priority</span>
        <select name="priority" defaultValue="medium" className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </label>
    </>
  );
}

function ExpenseFields() {
  return (
    <>
      <Field label="Amount" name="amount" type="number" required />
      <Field label="Category" name="category" required />
      <Field label="Date" name="date" type="date" />
      <Field label="Note" name="note" />
    </>
  );
}

function HabitFields() {
  return (
    <>
      <Field label="Name" name="name" required />
      <Field label="Color" name="color" type="color" />
      <label className="block">
        <span className="text-sm font-medium text-ink">Frequency</span>
        <select name="target_frequency" defaultValue="daily" className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand">
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </label>
    </>
  );
}

function NoteFields() {
  return (
    <>
      <Field label="Title" name="title" required />
      <label className="block">
        <span className="text-sm font-medium text-ink">Content</span>
        <textarea name="content" className="mt-2 min-h-28 w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-brand" />
      </label>
      <Field label="Tags, comma separated" name="tags" />
    </>
  );
}
