"use client";

import { useMemo } from "react";
import { Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
import { useAppStore } from "@/store";
import {
  getDashboardSummary,
  getMonthlySummaries,
  getCategoryBreakdown,
  formatCurrency,
  formatDate,
} from "@/lib/utils";
import SummaryCard from "@/components/ui/SummaryCard";
import BalanceTrendChart from "@/components/charts/BalanceTrendChart";
import SpendingPieChart from "@/components/charts/SpendingPieChart";
import MonthlyBarChart from "@/components/charts/MonthlyBarChart";
import { CATEGORY_COLORS } from "@/lib/mock-data";

export default function DashboardPage() {
  const { transactions, role } = useAppStore();

  const summary = useMemo(() => getDashboardSummary(transactions), [transactions]);
  const monthlySummaries = useMemo(() => getMonthlySummaries(transactions), [transactions]);
  const categoryBreakdown = useMemo(() => getCategoryBreakdown(transactions), [transactions]);
  const recentTransactions = useMemo(() => transactions.slice(0, 5), [transactions]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-[hsl(var(--text))]" style={{ fontFamily: "var(--font-display)" }}>
          Financial Overview
        </h1>
        <p className="text-sm text-[hsl(var(--text-muted))] mt-1">
          {role === "admin" ? "Full access — you can manage transactions." : "Read-only view."}
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Balance"
          value={summary.totalBalance}
          change={summary.balanceChange}
          icon={<Wallet className="w-4 h-4" />}
          accentColor="#6366f1"
          delay={0}
        />
        <SummaryCard
          title="Total Income"
          value={summary.totalIncome}
          change={summary.incomeChange}
          icon={<TrendingUp className="w-4 h-4" />}
          accentColor="#10b981"
          delay={80}
        />
        <SummaryCard
          title="Total Expenses"
          value={summary.totalExpenses}
          change={summary.expensesChange}
          icon={<TrendingDown className="w-4 h-4" />}
          accentColor="#ef4444"
          delay={160}
        />
        <SummaryCard
          title="Savings Rate"
          value={summary.savingsRate}
          icon={<PiggyBank className="w-4 h-4" />}
          accentColor="#f59e0b"
          isCurrency={false}
          suffix="%"
          delay={240}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Balance Trend */}
        <div className="card p-5 lg:col-span-2 animate-slide-up" style={{ animationDelay: "80ms", animationFillMode: "both" }}>
          <h2 className="text-sm font-semibold text-[hsl(var(--text))] mb-4">Balance Trend</h2>
          <div className="h-56">
            <BalanceTrendChart data={monthlySummaries} />
          </div>
        </div>

        {/* Spending breakdown */}
        <div className="card p-5 animate-slide-up" style={{ animationDelay: "160ms", animationFillMode: "both" }}>
          <h2 className="text-sm font-semibold text-[hsl(var(--text))] mb-4">Spending Breakdown</h2>
          <div className="h-56">
            <SpendingPieChart data={categoryBreakdown} />
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly comparison bar chart */}
        <div className="card p-5 lg:col-span-2 animate-slide-up" style={{ animationDelay: "120ms", animationFillMode: "both" }}>
          <h2 className="text-sm font-semibold text-[hsl(var(--text))] mb-4">Monthly Comparison</h2>
          <div className="h-48">
            <MonthlyBarChart data={monthlySummaries} />
          </div>
        </div>

        {/* Recent transactions */}
        <div className="card p-5 animate-slide-up" style={{ animationDelay: "200ms", animationFillMode: "both" }}>
          <h2 className="text-sm font-semibold text-[hsl(var(--text))] mb-3">Recent Activity</h2>
          <div className="space-y-3">
            {recentTransactions.map((txn) => {
              const color = CATEGORY_COLORS[txn.category] ?? "#94a3b8";
              return (
                <div key={txn.id} className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                    style={{ backgroundColor: `${color}18` }}
                  >
                    {txn.type === "income" ? "💰" : "💸"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[hsl(var(--text))] truncate">{txn.description}</p>
                    <p className="text-xs text-[hsl(var(--text-muted))]">{formatDate(txn.date, "dd MMM")}</p>
                  </div>
                  <span
                    className={`text-xs font-semibold font-mono ${
                      txn.type === "income" ? "text-emerald-500" : "text-red-500"
                    }`}
                  >
                    {txn.type === "income" ? "+" : "-"}{formatCurrency(txn.amount, true)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
