"use client";

import { useMemo } from "react";
import {
  TrendingUp, TrendingDown, Award, AlertTriangle,
  PiggyBank, Target, BarChart3, Repeat
} from "lucide-react";
import { useAppStore } from "@/store";
import {
  getMonthlySummaries,
  getCategoryBreakdown,
  formatCurrency,
} from "@/lib/utils";
import { CATEGORY_COLORS } from "@/lib/mock-data";
import MonthlyBarChart from "@/components/charts/MonthlyBarChart";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

export default function InsightsPage() {
  const { transactions } = useAppStore();

  const monthlySummaries = useMemo(() => getMonthlySummaries(transactions), [transactions]);
  const categoryBreakdown = useMemo(() => getCategoryBreakdown(transactions), [transactions]);

  // Compute insights
  const insights = useMemo(() => {
    const now = new Date();

    // This month vs last month
    const thisMonthTxns = transactions.filter((t) => {
      const d = new Date(t.date);
      return d >= startOfMonth(now) && d <= endOfMonth(now);
    });
    const lastMonthTxns = transactions.filter((t) => {
      const d = new Date(t.date);
      const prev = subMonths(now, 1);
      return d >= startOfMonth(prev) && d <= endOfMonth(prev);
    });

    const thisExpenses = thisMonthTxns.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const lastExpenses = lastMonthTxns.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const thisIncome = thisMonthTxns.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const lastIncome = lastMonthTxns.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);

    const expenseDelta = lastExpenses > 0 ? ((thisExpenses - lastExpenses) / lastExpenses) * 100 : 0;
    const incomeDelta = lastIncome > 0 ? ((thisIncome - lastIncome) / lastIncome) * 100 : 0;

    // Highest spending category
    const topCategory = categoryBreakdown[0];

    // Recurring (same category, similar amount within 10% appearing every month)
    const totalExpenses = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const totalIncome = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

    // Daily average spend (last 30 days)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const recentExpenses = transactions
      .filter((t) => t.type === "expense" && new Date(t.date) >= thirtyDaysAgo)
      .reduce((s, t) => s + t.amount, 0);
    const dailyAvg = recentExpenses / 30;

    // Savings trend (balance per month)
    const savingsTrend = monthlySummaries.map((m) => ({
      month: m.month,
      savings: m.income - m.expenses,
      rate: m.income > 0 ? ((m.income - m.expenses) / m.income) * 100 : 0,
    }));

    return {
      thisExpenses, lastExpenses, expenseDelta,
      thisIncome, lastIncome, incomeDelta,
      topCategory, savingsRate, dailyAvg,
      savingsTrend, totalIncome, totalExpenses,
    };
  }, [transactions, monthlySummaries, categoryBreakdown]);

  const InsightCard = ({
    icon, title, value, subtitle, accent, delay = 0
  }: {
    icon: React.ReactNode;
    title: string;
    value: string;
    subtitle: string;
    accent: string;
    delay?: number;
  }) => (
    <div
      className="card p-5 animate-slide-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${accent}18`, color: accent }}
        >
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-[hsl(var(--text-muted))] mb-0.5">{title}</p>
          <p className="text-lg font-bold text-[hsl(var(--text))] font-mono">{value}</p>
        </div>
      </div>
      <p className="text-xs text-[hsl(var(--text-secondary))]">{subtitle}</p>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[hsl(var(--text))]" style={{ fontFamily: "var(--font-display)" }}>
          Insights
        </h1>
        <p className="text-sm text-[hsl(var(--text-muted))] mt-1">
          Smart observations from your spending patterns.
        </p>
      </div>

      {/* Insight cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <InsightCard
          icon={<Award className="w-4 h-4" />}
          title="Highest Spending Category"
          value={insights.topCategory?.category ?? "—"}
          subtitle={`${formatCurrency(insights.topCategory?.amount ?? 0, true)} spent · ${insights.topCategory?.percentage.toFixed(1)}% of total expenses`}
          accent="#f59e0b"
          delay={0}
        />
        <InsightCard
          icon={<PiggyBank className="w-4 h-4" />}
          title="Overall Savings Rate"
          value={`${insights.savingsRate.toFixed(1)}%`}
          subtitle={insights.savingsRate >= 20 ? "Great job! You're saving above 20%." : "Aim for 20%+ savings rate."}
          accent="#10b981"
          delay={80}
        />
        <InsightCard
          icon={<Target className="w-4 h-4" />}
          title="Daily Avg Spend (30d)"
          value={formatCurrency(insights.dailyAvg, true)}
          subtitle={`${formatCurrency(insights.dailyAvg * 30, true)} projected monthly expenses`}
          accent="#6366f1"
          delay={160}
        />
        <InsightCard
          icon={insights.expenseDelta <= 0 ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
          title="Expense Change (MoM)"
          value={`${insights.expenseDelta >= 0 ? "+" : ""}${insights.expenseDelta.toFixed(1)}%`}
          subtitle={`${formatCurrency(insights.thisExpenses, true)} this month vs ${formatCurrency(insights.lastExpenses, true)} last month`}
          accent={insights.expenseDelta <= 0 ? "#10b981" : "#ef4444"}
          delay={240}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Monthly comparison */}
        <div className="card p-5 animate-slide-up" style={{ animationDelay: "100ms", animationFillMode: "both" }}>
          <h2 className="text-sm font-semibold text-[hsl(var(--text))] mb-4">Monthly Income vs Expenses</h2>
          <div className="h-52">
            <MonthlyBarChart data={monthlySummaries} />
          </div>
        </div>

        {/* Savings trend */}
        <div className="card p-5 animate-slide-up" style={{ animationDelay: "180ms", animationFillMode: "both" }}>
          <h2 className="text-sm font-semibold text-[hsl(var(--text))] mb-4">Savings Trend</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={insights.savingsTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-subtle))" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--text-muted))" }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `${v.toFixed(0)}%`}
                  tick={{ fontSize: 11, fill: "hsl(var(--text-muted))" }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip
                  formatter={(v: number) => [`${v.toFixed(1)}%`, "Savings Rate"]}
                  contentStyle={{
                    background: "hsl(var(--surface-secondary))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#savingsGrad)"
                  dot={{ r: 4, fill: "#10b981" }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category breakdown table */}
      <div className="card p-5 animate-slide-up" style={{ animationDelay: "200ms", animationFillMode: "both" }}>
        <h2 className="text-sm font-semibold text-[hsl(var(--text))] mb-4">Spending by Category</h2>
        <div className="space-y-3">
          {categoryBreakdown.slice(0, 8).map((cat) => {
            const color = CATEGORY_COLORS[cat.category] ?? "#94a3b8";
            return (
              <div key={cat.category}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                    <span className="text-sm text-[hsl(var(--text))]">{cat.category}</span>
                    <span className="text-xs text-[hsl(var(--text-muted))]">({cat.count} txns)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-[hsl(var(--text-muted))]">{cat.percentage.toFixed(1)}%</span>
                    <span className="text-sm font-semibold font-mono text-[hsl(var(--text))] w-20 text-right">
                      {formatCurrency(cat.amount, true)}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 bg-[hsl(var(--surface-tertiary))] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${cat.percentage}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Observations */}
      <div className="card p-5 animate-slide-up" style={{ animationDelay: "240ms", animationFillMode: "both" }}>
        <h2 className="text-sm font-semibold text-[hsl(var(--text))] mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[hsl(var(--accent))]" />
          Key Observations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            {
              icon: insights.savingsRate >= 20
                ? <TrendingUp className="w-4 h-4 text-emerald-500" />
                : <AlertTriangle className="w-4 h-4 text-amber-500" />,
              text: insights.savingsRate >= 20
                ? `Your savings rate of ${insights.savingsRate.toFixed(1)}% is healthy. Keep it up!`
                : `Your savings rate is ${insights.savingsRate.toFixed(1)}%. Consider cutting discretionary spending to reach 20%.`,
            },
            {
              icon: <Award className="w-4 h-4 text-amber-500" />,
              text: `Your biggest expense category is ${insights.topCategory?.category ?? "—"} at ${insights.topCategory?.percentage.toFixed(1)}% of total spending.`,
            },
            {
              icon: insights.expenseDelta <= 0
                ? <TrendingDown className="w-4 h-4 text-emerald-500" />
                : <TrendingUp className="w-4 h-4 text-red-500" />,
              text: insights.expenseDelta <= 0
                ? `Your expenses dropped ${Math.abs(insights.expenseDelta).toFixed(1)}% compared to last month.`
                : `Your expenses increased ${insights.expenseDelta.toFixed(1)}% compared to last month. Watch your budget.`,
            },
            {
              icon: <Repeat className="w-4 h-4 text-indigo-500" />,
              text: `Your daily average spend over the last 30 days is ${formatCurrency(insights.dailyAvg)}, projecting ${formatCurrency(insights.dailyAvg * 365, true)} annually.`,
            },
          ].map(({ icon, text }, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3 rounded-xl bg-[hsl(var(--surface-tertiary)/0.5)]"
            >
              <div className="flex-shrink-0 mt-0.5">{icon}</div>
              <p className="text-sm text-[hsl(var(--text-secondary))]">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
