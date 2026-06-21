"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { CalendarCheck, Flame, Plus } from "lucide-react";
import { EmptyState, LoadingState } from "@/components/status-state";
import { supabase } from "@/lib/supabase";
import type { Tables } from "@/lib/database.types";

type Habit = Tables<"habits">;
type HabitLog = Tables<"habit_logs">;

const today = () => new Date().toISOString().slice(0, 10);

function dateKey(offsetDays: number) {
  const date = new Date();
  date.setDate(date.getDate() - offsetDays);
  return date.toISOString().slice(0, 10);
}

function streakFor(habitId: string, logs: HabitLog[]) {
  const completed = new Set(logs.filter((log) => log.habit_id === habitId && log.completed).map((log) => log.date));
  let streak = 0;
  for (let offset = 0; offset < 365; offset += 1) {
    if (!completed.has(dateKey(offset))) break;
    streak += 1;
  }
  return streak;
}

function tuầnlyRate(habitId: string, logs: HabitLog[]) {
  const completed = new Set(logs.filter((log) => log.habit_id === habitId && log.completed).map((log) => log.date));
  const count = Array.from({ length: 7 }).filter((_, offset) => completed.has(dateKey(offset))).length;
  return Math.round((count / 7) * 100);
}

export function HabitsClient() {
  const [userId, setUserId] = useState<string | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadHabits() {
    if (!supabase) return;
    setLoading(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const currentUserId = sessionData.session?.user.id ?? null;
    setUserId(currentUserId);

    if (!currentUserId) {
      setLoading(false);
      return;
    }

    const [habitsResult, logsResult] = await Promise.all([
      supabase.from("habits").select("*").order("created_at", { ascending: false }),
      supabase.from("habit_logs").select("*").gte("date", dateKey(41)).order("date", { ascending: false })
    ]);

    setHabits(habitsResult.data ?? []);
    setLogs(logsResult.data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadHabits();
  }, []);

  const ranked = useMemo(() => habits.map((habit) => ({ habit, streak: streakFor(habit.id, logs), rate: tuầnlyRate(habit.id, logs) })).sort((a, b) => b.streak - a.streak), [habits, logs]);

  async function handleAddHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    if (!name) return;

    await supabase.from("habits").insert({
      user_id: userId,
      name,
      color: String(form.get("color") || "#2563EB"),
      target_frequency: String(form.get("target_frequency") || "daily") as Habit["target_frequency"]
    });
    setMessage("Đã tạo thói quen.");
    event.currentTarget.reset();
    await loadHabits();
  }

  async function toggleToday(habit: Habit) {
    if (!supabase || !userId) return;
    const existing = logs.find((log) => log.habit_id === habit.id && log.date === today());

    if (existing) {
      await supabase.from("habit_logs").delete().eq("id", existing.id);
    } else {
      await supabase.from("habit_logs").insert({ habit_id: habit.id, user_id: userId, date: today(), completed: true });
    }

    await loadHabits();
  }

  if (loading) return <LoadingState title="Đang tải thói quen" message="Đang đọc check-in và chuỗi ngày." />;

  const completedDates = new Set(logs.filter((log) => log.completed).map((log) => log.date));
  const best = ranked[0];
  const weakest = [...ranked].sort((a, b) => a.rate - b.rate)[0];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-semibold text-ink sm:text-3xl">Thói quen</h1><p className="mt-2 text-sm text-muted">Xây chuỗi ngày cho học code, gym, ngủ, đọc sách và kỷ luật tài chính.</p></div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <form onSubmit={handleAddHabit} className="rounded-lg border border-line bg-panel p-5 shadow-soft">
          <h2 className="text-lg font-semibold text-ink"><Plus className="mr-2 inline h-5 w-5" />Thêm thói quen</h2>
          <div className="mt-4 space-y-3">
            <label className="block"><span className="text-sm font-medium text-ink">Tên</span><input name="name" required className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink" /></label>
            <label className="block"><span className="text-sm font-medium text-ink">Màu</span><input name="color" type="color" defaultValue="#2563EB" className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3" /></label>
            <label className="block"><span className="text-sm font-medium text-ink">Tần suất</span><select name="target_frequency" className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink"><option value="daily">Hằng ngày</option><option value="tuầnly">Hằng tuần</option></select></label>
            {message ? <p className="rounded-md bg-canvas p-3 text-sm text-mint">{message}</p> : null}
            <button className="h-10 w-full rounded-md bg-ink px-4 text-sm font-semibold text-panel">Tạo thói quen</button>
          </div>
        </form>

        <div className="grid gap-4 sm:grid-cols-2">
          <Stat title="Chuỗi tốt nhất" value={best ? `${best.habit.name}: ${best.streak} ngày` : "Chưa có dữ liệu"} icon={Flame} />
          <Stat title="Cần chú ý" value={weakest ? `${weakest.habit.name}: ${weakest.rate}% tuần` : "Chưa có dữ liệu"} icon={CalendarCheck} />
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ranked.length ? ranked.map(({ habit, streak, rate }) => {
          const checked = logs.some((log) => log.habit_id === habit.id && log.date === today());
          return (
            <article key={habit.id} className="rounded-lg border border-line bg-panel p-5 shadow-soft">
              <div className="flex items-center justify-between"><div className="h-4 w-4 rounded" style={{ backgroundColor: habit.color ?? "#2563EB" }} /><span className="text-xs font-semibold text-muted">{rate}% tuần</span></div>
              <h2 className="mt-5 text-lg font-semibold text-ink">{habit.name}</h2>
              <p className="mt-1 text-sm text-muted">{streak} ngày liên tiếp</p>
              <button onClick={() => toggleToday(habit)} className={checked ? "mt-5 h-10 w-full rounded-md bg-mint text-sm font-semibold text-white" : "mt-5 h-10 w-full rounded-md border border-line text-sm font-semibold text-ink"}>{checked ? "Đã check-in" : "Check-in"}</button>
            </article>
          );
        }) : <div className="sm:col-span-2 xl:col-span-4"><EmptyState title="Chưa có thói quen" message="Tạo một thói quen để bắt đầu theo dõi chuỗi ngày." /></div>}
      </section>

      <section className="mt-6 rounded-lg border border-line bg-panel p-5 shadow-soft sm:p-6">
        <h2 className="text-lg font-semibold text-ink">Heatmap tháng</h2>
        <div className="mt-5 grid grid-cols-[repeat(7,minmax(0,1fr))] gap-2 sm:grid-cols-[repeat(14,minmax(0,1fr))]">
          {Array.from({ length: 42 }).map((_, index) => {
            const key = dateKey(41 - index);
            return <div key={key} title={key} className={completedDates.has(key) ? "h-5 rounded bg-mint" : "h-5 rounded bg-canvas"} />;
          })}
        </div>
      </section>
    </div>
  );
}

function Stat({ title, value, icon: Icon }: { title: string; value: string; icon: any }) {
  return <div className="rounded-lg border border-line bg-panel p-5 shadow-soft"><Icon className="mb-4 h-5 w-5 text-brand" /><p className="text-sm text-muted">{title}</p><p className="mt-1 text-xl font-semibold text-ink">{value}</p></div>;
}
