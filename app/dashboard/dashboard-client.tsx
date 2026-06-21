"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgeDollarSign, BrainCircuit, CalendarCheck, CheckCircle2, Clock3, FileText, Flame, Plus, Sparkles, WalletCards } from "lucide-react";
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

const quickAddLabels: Record<QuickAddType, string> = {
  task: "Việc",
  expense: "Chi tiêu",
  habit: "Thói quen",
  note: "Ghi chú"
};

function dateOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

function dateOnlyOffset(days: number) {
  return dateOffset(days).toISOString().slice(0, 10);
}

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

function priorityLabel(priority: Task["priority"]) {
  if (priority === "high") return "Cao";
  if (priority === "medium") return "Vừa";
  return "Thấp";
}

function frequencyLabel(value: Habit["target_frequency"]) {
  if (value === "weekly") return "Hằng tuần";
  return "Hằng ngày";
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
  const [seedMessage, setSeedMessage] = useState("");
  const [seedLoading, setSeedLoading] = useState(false);
  const [brief, setBrief] = useState("Tạo bản tóm tắt sau lần đồng bộ đầu tiên.");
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
    { label: "Việc hôm nay", value: `${summary.todayTasks.length} việc`, detail: `${summary.activeTasks.length} việc đang mở`, icon: Clock3, color: "text-brand" },
    { label: "Chi tiêu tháng", value: formatVnd(summary.monthlyExpenses), detail: "Khoản chi đã ghi trong tháng", icon: BadgeDollarSign, color: "text-coral" },
    { label: "Chuỗi thói quen", value: `${summary.bestHabit?.streak ?? 0} ngày`, detail: summary.bestHabit?.habit.name ?? "Chưa có thói quen", icon: Flame, color: "text-amber" },
    { label: "Ghi chú đã xử lý", value: `${summary.processedDocs} mục`, detail: `${data.notes.length} ghi chú, ${data.documents.length} tài liệu`, icon: FileText, color: "text-mint" }
  ];

  async function seedDemoData() {
    if (!supabase || !userId) return;

    setSeedLoading(true);
    setSeedMessage("");

    const slug = `mylifeos-${userId.slice(0, 8)}`;

    try {
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: userId,
        headline: "Full-stack student building AI productivity tools",
        bio: "Mình đang xây MyLifeOS để quản lý công việc, tài chính, thói quen và ghi chú học tập bằng AI.",
        public_slug: slug
      });
      if (profileError) throw profileError;

      const { error: taskError } = await supabase.from("tasks").insert([
        { user_id: userId, title: "Hoàn thiện CV portfolio", description: "Cập nhật project MyLifeOS vào CV và GitHub.", status: "doing", priority: "high", deadline: dateOffset(0).toISOString(), category: "Portfolio" },
        { user_id: userId, title: "Học Next.js App Router", description: "Ôn route, server component và API route.", status: "todo", priority: "high", deadline: dateOffset(1).toISOString(), category: "Học tập" },
        { user_id: userId, title: "Dọn ghi chú môn học", description: "Gom tài liệu PDF và tóm tắt ý chính.", status: "todo", priority: "medium", deadline: dateOffset(3).toISOString(), category: "Học tập" },
        { user_id: userId, title: "Đăng bài blog đầu tiên", description: "Viết bài giới thiệu MyLifeOS và quy trình làm app.", status: "todo", priority: "medium", deadline: dateOffset(7).toISOString(), category: "Portfolio" },
        { user_id: userId, title: "Review chi tiêu tuần này", description: "Kiểm tra danh mục ăn uống, học tập, di chuyển.", status: "done", priority: "low", deadline: dateOffset(-1).toISOString(), category: "Tài chính", completed_at: dateOffset(-1).toISOString() }
      ]);
      if (taskError) throw taskError;

      const { error: transactionError } = await supabase.from("transactions").insert([
        { user_id: userId, type: "income", amount: 5000000, category: "Lương", note: "Thu nhập part-time", transaction_date: dateOnlyOffset(-5) },
        { user_id: userId, type: "expense", amount: 850000, category: "Học tập", note: "Khóa học và tài liệu", transaction_date: dateOnlyOffset(-4) },
        { user_id: userId, type: "expense", amount: 320000, category: "Ăn uống", note: "Ăn uống trong tuần", transaction_date: dateOnlyOffset(-3) },
        { user_id: userId, type: "expense", amount: 180000, category: "Di chuyển", note: "Xăng xe và gửi xe", transaction_date: dateOnlyOffset(-2) },
        { user_id: userId, type: "expense", amount: 450000, category: "Giải trí", note: "Cafe, phim, gặp bạn", transaction_date: dateOnlyOffset(-1) }
      ]);
      if (transactionError) throw transactionError;

      const { error: budgetError } = await supabase.from("budgets").upsert([
        { user_id: userId, category: "Ăn uống", monthly_limit: 1800000 },
        { user_id: userId, category: "Học tập", monthly_limit: 1200000 },
        { user_id: userId, category: "Di chuyển", monthly_limit: 700000 },
        { user_id: userId, category: "Giải trí", monthly_limit: 900000 }
      ], { onConflict: "user_id,category" });
      if (budgetError) throw budgetError;

      const { data: habitRows, error: habitError } = await supabase.from("habits").insert([
        { user_id: userId, name: "Học code", color: "#2563EB", target_frequency: "daily" },
        { user_id: userId, name: "Gym", color: "#10B981", target_frequency: "daily" },
        { user_id: userId, name: "Ngủ sớm", color: "#F59E0B", target_frequency: "daily" }
      ]).select("id, name");
      if (habitError) throw habitError;

      const habitLogs = (habitRows ?? []).flatMap((habit, habitIndex) =>
        Array.from({ length: 7 }).flatMap((_, index) => {
          const shouldSkip = habitIndex === 2 && index % 3 === 0;
          return shouldSkip ? [] : [{ habit_id: habit.id, user_id: userId, date: dateOnlyOffset(-index), completed: true }];
        })
      );
      if (habitLogs.length) {
        const { error: logError } = await supabase.from("habit_logs").insert(habitLogs);
        if (logError) throw logError;
      }

      const { error: noteError } = await supabase.from("notes").insert([
        { user_id: userId, title: "Ý tưởng portfolio MyLifeOS", content: "MyLifeOS là dashboard cá nhân gồm công việc, tài chính, thói quen, ghi chú AI và profile public. Điểm khoe CV là có auth, database, RLS, AI API và giao diện responsive.", tags: ["portfolio", "ai", "nextjs"] },
        { user_id: userId, title: "Kế hoạch học code tuần này", content: "Tập trung Next.js App Router, Supabase RLS, TypeScript type safety và deploy Vercel. Mỗi ngày hoàn thành ít nhất một task nhỏ có thể demo.", tags: ["study", "code"] }
      ]);
      if (noteError) throw noteError;

      const { error: documentError } = await supabase.from("documents").insert([
        { user_id: userId, file_name: "Next.js notes", file_url: "manual", extracted_text: "App Router dùng thư mục app, route segment, server component mặc định, client component khi cần state hoặc event handler. API route đặt trong app/api.", summary: "Ghi chú nhanh về App Router và API route." },
        { user_id: userId, file_name: "Supabase RLS checklist", file_url: "manual", extracted_text: "Bật Row Level Security cho từng bảng. Policy cần đảm bảo auth.uid() bằng user_id hoặc id. Public profile chỉ select khi public_slug không null.", summary: "Checklist bảo mật Supabase RLS." }
      ]);
      if (documentError) throw documentError;

      const { error: projectError } = await supabase.from("projects").insert([
        { user_id: userId, title: "MyLifeOS", description: "AI personal dashboard quản lý task, tài chính, thói quen, ghi chú và portfolio public.", tech_stack: ["Next.js", "TypeScript", "Tailwind", "Supabase", "OpenAI"], github_url: "https://github.com/thuyetnvt/MyLifeOS", demo_url: "", cover_image: "", public: true },
        { user_id: userId, title: "AI Notes MVP", description: "Module ghi chú và hỏi đáp tài liệu dùng API tóm tắt.", tech_stack: ["React", "Supabase", "OpenAI"], github_url: "", demo_url: "", cover_image: "", public: true }
      ]);
      if (projectError) throw projectError;

      setSeedMessage("Đã tạo dữ liệu mẫu cho tất cả module.");
      await loadDashboardData();
    } catch (error) {
      setSeedMessage(error instanceof Error ? `Tạo dữ liệu mẫu lỗi: ${error.message}` : "Tạo dữ liệu mẫu lỗi.");
    } finally {
      setSeedLoading(false);
    }
  }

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
        category: String(form.get("category") ?? "Chung")
      });
    }

    if (quickAddType === "expense") {
      const amount = Number(form.get("amount") ?? 0);
      if (!amount) return;
      await supabase.from("transactions").insert({
        user_id: userId,
        type: "expense",
        amount,
        category: String(form.get("category") ?? "Khác"),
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

    setQuickAddMessage("Đã thêm. Dashboard đã làm mới.");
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
    setBrief(result.brief ?? "Chưa tạo bản tóm tắt.");
    setBriefLoading(false);
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
        <LoadingState title="Đang tải tổng quan" message="Đang đọc công việc, tài chính, thói quen và ghi chú từ Supabase." />
      </div>
    );
  }

  const focusTasks = sortTasks(summary.activeTasks).slice(0, 4);
  const habitCards = data.habits.slice(0, 4).map((habit) => ({ habit, streak: computeHabitStreak(habit, data.habitLogs) }));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-brand">Dashboard cá nhân AI</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink sm:text-3xl">Chào buổi tối</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">Dashboard đã kết nối Supabase và sẵn sàng theo dõi hằng ngày.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button onClick={seedDemoData} disabled={seedLoading} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-line bg-panel px-4 text-sm font-semibold text-ink shadow-sm hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
            <Sparkles className="h-4 w-4" />
            {seedLoading ? "Đang tạo mẫu" : "Tạo dữ liệu mẫu"}
          </button>
          <button onClick={() => setQuickAddOpen(true)} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-panel sm:w-auto">
            <Plus className="h-4 w-4" />
            Thêm nhanh
          </button>
        </div>
      </header>

      {seedMessage ? <p className="mb-4 rounded-md border border-line bg-panel px-4 py-3 text-sm text-muted shadow-sm">{seedMessage}</p> : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">Việc cần tập trung hôm nay</h2>
              <p className="text-sm text-muted">Sắp xếp theo độ gấp và ưu tiên.</p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-muted" />
          </div>
          {focusTasks.length ? (
            <div className="space-y-3">
              {focusTasks.map((task) => (
                <div key={task.id} className="flex flex-col gap-3 rounded-md border border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-ink">{task.title}</p>
                    <p className="mt-1 text-sm text-muted">{task.deadline ? new Date(task.deadline).toLocaleString("vi-VN") : "Không có deadline"}</p>
                  </div>
                  <span className="w-fit rounded-md bg-canvas px-3 py-1 text-xs font-semibold text-ink">{priorityLabel(task.priority)}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Chưa có việc đang mở" message="Dùng Thêm nhanh để tạo việc đầu tiên." icon={CheckCircle2} />
          )}
        </div>

        <div className="rounded-lg border border-line bg-ink p-5 text-panel shadow-soft sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <BrainCircuit className="h-5 w-5 text-mint" />
            <h2 className="text-lg font-semibold">Tóm tắt ngày bằng AI</h2>
          </div>
          <p className="text-sm leading-6 text-panel/80">{brief}</p>
          <button onClick={generateBrief} disabled={briefLoading} className="mt-5 h-10 rounded-md bg-panel px-4 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-70">
            {briefLoading ? "Đang tạo" : "Tạo tóm tắt mới"}
          </button>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Chi tiêu theo danh mục</h2>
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
            <EmptyState title="Tháng này chưa có khoản chi" message="Thêm một khoản chi để xem thống kê theo danh mục." icon={WalletCards} />
          )}
        </div>

        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Check-in thói quen</h2>
          {habitCards.length ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {habitCards.map(({ habit, streak }) => (
                <div key={habit.id} className="rounded-md border border-line p-4">
                  <div className="flex items-center justify-between">
                    <CalendarCheck className="h-5 w-5 text-brand" />
                    <span className="text-xs font-semibold text-mint">{frequencyLabel(habit.target_frequency)}</span>
                  </div>
                  <p className="mt-4 font-semibold text-ink">{habit.name}</p>
                  <p className="mt-1 text-sm text-muted">{streak} ngày liên tiếp</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Chưa có thói quen" message="Tạo thói quen bằng Thêm nhanh để bắt đầu theo dõi chuỗi ngày." icon={Flame} />
          )}
        </div>
      </section>

      {quickAddOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 px-4">
          <div className="w-full max-w-xl rounded-lg border border-line bg-panel p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-ink">Thêm nhanh</h2>
                <p className="text-sm text-muted">Tạo dữ liệu nhanh mà không cần rời trang này.</p>
              </div>
              <button onClick={() => setQuickAddOpen(false)} className="h-9 rounded-md border border-line px-3 text-sm font-semibold text-ink">Đóng</button>
            </div>

            <div className="mb-4 grid grid-cols-4 gap-2">
              {(["task", "expense", "habit", "note"] as QuickAddType[]).map((type) => (
                <button key={type} onClick={() => setQuickAddType(type)} className={quickAddType === type ? "rounded-md bg-ink px-3 py-2 text-sm font-semibold text-panel" : "rounded-md border border-line px-3 py-2 text-sm font-semibold text-ink"}>
                  {quickAddLabels[type]}
                </button>
              ))}
            </div>

            <form onSubmit={handleQuickAdd} className="space-y-3">
              {quickAddType === "task" ? <TaskFields /> : null}
              {quickAddType === "expense" ? <ExpenseFields /> : null}
              {quickAddType === "habit" ? <HabitFields /> : null}
              {quickAddType === "note" ? <NoteFields /> : null}
              {quickAddMessage ? <p className="rounded-md bg-canvas p-3 text-sm text-mint">{quickAddMessage}</p> : null}
              <button className="h-10 w-full rounded-md bg-ink px-4 text-sm font-semibold text-panel">Thêm {quickAddLabels[quickAddType].toLowerCase()}</button>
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
      <Field label="Tiêu đề" name="title" required />
      <Field label="Deadline" name="deadline" type="datetime-local" />
      <Field label="Danh mục" name="category" />
      <label className="block">
        <span className="text-sm font-medium text-ink">Ưu tiên</span>
        <select name="priority" defaultValue="medium" className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand">
          <option value="low">Thấp</option>
          <option value="medium">Vừa</option>
          <option value="high">Cao</option>
        </select>
      </label>
    </>
  );
}

function ExpenseFields() {
  return (
    <>
      <Field label="Số tiền" name="amount" type="number" required />
      <Field label="Danh mục" name="category" required />
      <Field label="Ngày" name="date" type="date" />
      <Field label="Ghi chú" name="note" />
    </>
  );
}

function HabitFields() {
  return (
    <>
      <Field label="Tên" name="name" required />
      <Field label="Màu" name="color" type="color" />
      <label className="block">
        <span className="text-sm font-medium text-ink">Tần suất</span>
        <select name="target_frequency" defaultValue="daily" className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand">
          <option value="daily">Hằng ngày</option>
          <option value="weekly">Hằng tuần</option>
        </select>
      </label>
    </>
  );
}

function NoteFields() {
  return (
    <>
      <Field label="Tiêu đề" name="title" required />
      <label className="block">
        <span className="text-sm font-medium text-ink">Nội dung</span>
        <textarea name="content" className="mt-2 min-h-28 w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-brand" />
      </label>
      <Field label="Tag, cách nhau bằng dấu phẩy" name="tags" />
    </>
  );
}