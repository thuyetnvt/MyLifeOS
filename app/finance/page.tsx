import { Plus, TrendingDown, TrendingUp } from "lucide-react";
import { spendingCategories } from "@/lib/data";

export default function FinancePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-ink">Finance</h1>
          <p className="mt-2 text-sm text-muted">Track income, spending, budget pressure, and monthly health.</p>
        </div>
        <button className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white"><Plus className="h-4 w-4" /> Add transaction</button>
      </header>
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft"><TrendingUp className="mb-4 h-5 w-5 text-mint" /><p className="text-sm text-muted">Income</p><p className="mt-1 text-2xl font-semibold text-ink">8.5M VND</p></div>
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft"><TrendingDown className="mb-4 h-5 w-5 text-coral" /><p className="text-sm text-muted">Expenses</p><p className="mt-1 text-2xl font-semibold text-ink">3.2M VND</p></div>
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft"><p className="text-sm text-muted">Balance</p><p className="mt-6 text-2xl font-semibold text-ink">5.3M VND</p></div>
      </section>
      <section className="mt-6 rounded-lg border border-line bg-panel p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-ink">Budget Usage</h2>
        <div className="mt-5 space-y-4">
          {spendingCategories.map((category) => (
            <div key={category.name}>
              <div className="mb-2 flex justify-between text-sm"><span className="font-medium text-ink">{category.name}</span><span className="text-muted">{category.amount}</span></div>
              <div className="h-2 rounded-full bg-canvas"><div className="h-2 rounded-full bg-mint" style={{ width: `${category.percent}%` }} /></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
