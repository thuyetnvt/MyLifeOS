"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Plus, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { EmptyState, LoadingState } from "@/components/status-state";
import { supabase } from "@/lib/supabase";
import type { Tables } from "@/lib/database.types";

type Transaction = Tables<"transactions">;
type Budget = Tables<"budgets">;

type FormMode = "transaction" | "budget";

function isThisMonth(value: string) {
  const date = new Date(value);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

function formatVnd(amount: number) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(amount);
}

export function FinanceClient() {
  const [userId, setUserId] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [formMode, setFormMode] = useState<FormMode>("transaction");
  const [message, setMessage] = useState("");

  async function loadFinance() {
    if (!supabase) return;
    setLoading(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const currentUserId = sessionData.session?.user.id ?? null;
    setUserId(currentUserId);

    if (!currentUserId) {
      setLoading(false);
      return;
    }

    const [transactionsResult, budgetsResult] = await Promise.all([
      supabase.from("transactions").select("*").order("transaction_date", { ascending: false }).limit(120),
      supabase.from("budgets").select("*").order("category", { ascending: true })
    ]);

    setTransactions(transactionsResult.data ?? []);
    setBudgets(budgetsResult.data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadFinance();
  }, []);

  const summary = useMemo(() => {
    const monthTransactions = transactions.filter((transaction) => isThisMonth(transaction.transaction_date));
    const income = monthTransactions.filter((transaction) => transaction.type === "income").reduce((sum, transaction) => sum + Number(transaction.amount), 0);
    const expenses = monthTransactions.filter((transaction) => transaction.type === "expense").reduce((sum, transaction) => sum + Number(transaction.amount), 0);
    const categoryTotals = monthTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce<Record<string, number>>((acc, transaction) => {
        acc[transaction.category] = (acc[transaction.category] ?? 0) + Number(transaction.amount);
        return acc;
      }, {});

    return { income, expenses, balance: income - expenses, categoryTotals };
  }, [transactions]);

  async function handleTransactionSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId) return;

    const form = new FormData(event.currentTarget);
    const amount = Number(form.get("amount") ?? 0);
    if (!amount) return;

    await supabase.from("transactions").insert({
      user_id: userId,
      type: String(form.get("type")) as Transaction["type"],
      amount,
      category: String(form.get("category") || "Khác"),
      note: String(form.get("note") || ""),
      transaction_date: String(form.get("transaction_date") || new Date().toISOString().slice(0, 10))
    });

    setMessage("Đã lưu giao dịch.");
    event.currentTarget.reset();
    await loadFinance();
  }

  async function handleBudgetSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId) return;

    const form = new FormData(event.currentTarget);
    const category = String(form.get("category") || "Khác");
    const monthly_limit = Number(form.get("monthly_limit") ?? 0);

    await supabase.from("budgets").upsert({ user_id: userId, category, monthly_limit }, { onConflict: "user_id,category" });

    setMessage("Đã lưu ngân sách.");
    event.currentTarget.reset();
    await loadFinance();
  }

  if (loading) {
    return <LoadingState title="Đang tải tài chính" message="Đang đọc giao dịch và ngân sách." />;
  }

  const budgetRows = budgets.map((budget) => {
    const used = summary.categoryTotals[budget.category] ?? 0;
    const percent = budget.monthly_limit > 0 ? Math.min(100, Math.round((used / Number(budget.monthly_limit)) * 100)) : 0;
    return { ...budget, used, percent };
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Tài chính</h1>
          <p className="mt-2 text-sm text-muted">Theo dõi thu nhập, chi tiêu, ngân sách và sức khỏe tài chính tháng.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setFormMode("transaction")} className="h-10 rounded-md bg-ink px-4 text-sm font-semibold text-panel"><Plus className="mr-2 inline h-4 w-4" />Giao dịch</button>
          <button onClick={() => setFormMode("budget")} className="h-10 rounded-md border border-line px-4 text-sm font-semibold text-ink">Ngân sách</button>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard icon={TrendingUp} label="Thu nhập" value={formatVnd(summary.income)} color="text-mint" />
        <SummaryCard icon={TrendingDown} label="Chi tiêu" value={formatVnd(summary.expenses)} color="text-coral" />
        <SummaryCard icon={Wallet} label="Số dư" value={formatVnd(summary.balance)} color="text-brand" />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={formMode === "transaction" ? handleTransactionSubmit : handleBudgetSubmit} className="rounded-lg border border-line bg-panel p-5 shadow-soft">
          <h2 className="text-lg font-semibold text-ink">{formMode === "transaction" ? "Thêm giao dịch" : "Thêm ngân sách"}</h2>
          <div className="mt-4 space-y-3">
            {formMode === "transaction" ? <TransactionFields /> : <BudgetFields />}
            {message ? <p className="rounded-md bg-canvas p-3 text-sm text-mint">{message}</p> : null}
            <button className="h-10 w-full rounded-md bg-ink px-4 text-sm font-semibold text-panel">Lưu</button>
          </div>
        </form>

        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft">
          <h2 className="text-lg font-semibold text-ink">Mức dùng ngân sách</h2>
          {budgetRows.length ? (
            <div className="mt-5 space-y-4">
              {budgetRows.map((budget) => (
                <div key={budget.id}>
                  <div className="mb-2 flex justify-between gap-4 text-sm">
                    <span className="font-medium text-ink">{budget.category}</span>
                    <span className={budget.percent >= 100 ? "text-coral" : "text-muted"}>{formatVnd(budget.used)} / {formatVnd(Number(budget.monthly_limit))}</span>
                  </div>
                  <div className="h-2 rounded-full bg-canvas"><div className={budget.percent >= 100 ? "h-2 rounded-full bg-coral" : "h-2 rounded-full bg-mint"} style={{ width: `${budget.percent}%` }} /></div>
                </div>
              ))}
            </div>
          ) : <EmptyState title="Chưa có ngân sách" message="Tạo ngân sách tháng theo danh mục để xem cảnh báo ở đây." />}
        </div>
      </section>

      <section className="mt-6 rounded-lg border border-line bg-panel p-5 shadow-soft">
        <h2 className="text-lg font-semibold text-ink">Giao dịch gần đây</h2>
        {transactions.length ? (
          <div className="mt-4 divide-y divide-line">
            {transactions.slice(0, 12).map((transaction) => (
              <div key={transaction.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div><p className="font-medium text-ink">{transaction.category}</p><p className="text-sm text-muted">{transaction.note || transaction.transaction_date}</p></div>
                <p className={transaction.type === "income" ? "font-semibold text-mint" : "font-semibold text-coral"}>{transaction.type === "income" ? "+" : "-"}{formatVnd(Number(transaction.amount))}</p>
              </div>
            ))}
          </div>
        ) : <EmptyState title="Chưa có giao dịch gần đây" message="Thêm khoản thu hoặc chi để bắt đầu theo dõi tài chính." />}
      </section>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  return <div className="rounded-lg border border-line bg-panel p-5 shadow-soft"><Icon className={`mb-4 h-5 w-5 ${color}`} /><p className="text-sm text-muted">{label}</p><p className="mt-1 text-2xl font-semibold text-ink">{value}</p></div>;
}

function BaseField({ label, name, type = "text", required = false }: { label: string; name: string; type?: string; required?: boolean }) {
  return <label className="block"><span className="text-sm font-medium text-ink">{label}</span><input name={name} type={type} required={required} className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" /></label>;
}

function TransactionFields() {
  return <><label className="block"><span className="text-sm font-medium text-ink">Loại</span><select name="type" className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink"><option value="expense">Chi tiêu</option><option value="income">Thu nhập</option></select></label><BaseField label="Số tiền" name="amount" type="number" required /><BaseField label="Danh mục" name="category" required /><BaseField label="Ngày" name="transaction_date" type="date" /><BaseField label="Ghi chú" name="note" /></>;
}

function BudgetFields() {
  return <><BaseField label="Danh mục" name="category" required /><BaseField label="Giới hạn tháng" name="monthly_limit" type="number" required /></>;
}