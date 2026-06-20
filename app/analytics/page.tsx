"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, Flame, TrendingUp, WalletCards } from "lucide-react";
import { LoadingState } from "@/components/status-state";
import { supabase } from "@/lib/supabase";
import type { Tables } from "@/lib/database.types";

type Task = Tables<"tasks">;
type Transaction = Tables<"transactions">;
type Habit = Tables<"habits">;
type HabitLog = Tables<"habit_logs">;

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);

  useEffect(() => {
    async function load() {
      if (!supabase) return;
      setLoading(true);
      const [taskResult, transactionResult, habitResult, logResult] = await Promise.all([
        supabase.from("tasks").select("*").limit(200),
        supabase.from("transactions").select("*").limit(200),
        supabase.from("habits").select("*").limit(100),
        supabase.from("habit_logs").select("*").limit(300)
      ]);
      setTasks(taskResult.data ?? []);
      setTransactions(transactionResult.data ?? []);
      setHabits(habitResult.data ?? []);
      setLogs(logResult.data ?? []);
      setLoading(false);
    }
    load();
  }, []);

  const stats = useMemo(() => {
    const done = tasks.filter((task) => task.status === "done").length;
    const productivity = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    const income = transactions.filter((transaction) => transaction.type === "income").reduce((sum, item) => sum + Number(item.amount), 0);
    const expense = transactions.filter((transaction) => transaction.type === "expense").reduce((sum, item) => sum + Number(item.amount), 0);
    const financeHealth = income ? Math.max(0, Math.round(((income - expense) / income) * 100)) : 0;
    const habitRate = habits.length ? Math.round((logs.filter((log) => log.completed).length / Math.max(1, habits.length * 7)) * 100) : 0;
    const lifeScore = Math.round((productivity + financeHealth + Math.min(habitRate, 100)) / 3);
    return { productivity, financeHealth, habitRate: Math.min(habitRate, 100), lifeScore };
  }, [tasks, transactions, habits, logs]);

  if (loading) return <div className="mx-auto w-full max-w-6xl px-4 py-5"><LoadingState title="Loading analytics" message="Calculating your Life Score." /></div>;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
      <header className="mb-6"><p className="text-sm font-medium text-brand">Personal Analytics</p><h1 className="mt-1 text-2xl font-semibold text-ink sm:text-3xl">Life Score: {stats.lifeScore}</h1><p className="mt-2 text-sm text-muted">A compact view of productivity, finance health, and habit consistency.</p></header>
      <section className="grid gap-4 md:grid-cols-4">
        <ScoreCard icon={BarChart3} label="Productivity" value={stats.productivity} />
        <ScoreCard icon={WalletCards} label="Finance Health" value={stats.financeHealth} />
        <ScoreCard icon={Flame} label="Habit Consistency" value={stats.habitRate} />
        <ScoreCard icon={TrendingUp} label="Life Score" value={stats.lifeScore} />
      </section>
      <section className="mt-6 rounded-lg border border-line bg-panel p-5 shadow-soft"><h2 className="text-lg font-semibold text-ink">Monthly Report</h2><p className="mt-3 text-sm leading-6 text-muted">Completed tasks: {tasks.filter((task) => task.status === "done").length}. Transactions tracked: {transactions.length}. Habit check-ins: {logs.filter((log) => log.completed).length}. Use these numbers to decide what to improve next week.</p></section>
    </div>
  );
}

function ScoreCard({ icon: Icon, label, value }: { icon: any; label: string; value: number }) {
  return <div className="rounded-lg border border-line bg-panel p-5 shadow-soft"><Icon className="mb-4 h-5 w-5 text-brand" /><p className="text-sm text-muted">{label}</p><p className="mt-1 text-3xl font-semibold text-ink">{value}</p><div className="mt-4 h-2 rounded-full bg-canvas"><div className="h-2 rounded-full bg-brand" style={{ width: `${Math.min(100, value)}%` }} /></div></div>;
}
