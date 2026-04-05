import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Transaction, MonthlySummary, CategoryBreakdown, DashboardSummary, FilterState } from "@/types";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, compact = false): string {
  if (compact && amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }
  if (compact && amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string, fmt = "dd MMM yyyy"): string {
  return format(new Date(dateStr), fmt);
}

export function getMonthlySummaries(transactions: Transaction[]): MonthlySummary[] {
  const months: Record<string, MonthlySummary> = {};

  transactions.forEach((txn) => {
    const monthKey = format(new Date(txn.date), "MMM yyyy");
    const shortKey = format(new Date(txn.date), "MMM");
    if (!months[monthKey]) {
      months[monthKey] = { month: shortKey, income: 0, expenses: 0, balance: 0 };
    }
    if (txn.type === "income") {
      months[monthKey].income += txn.amount;
    } else {
      months[monthKey].expenses += txn.amount;
    }
    months[monthKey].balance = months[monthKey].income - months[monthKey].expenses;
  });

  return Object.entries(months)
    .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
    .map(([, v]) => v);
}

export function getCategoryBreakdown(transactions: Transaction[]): CategoryBreakdown[] {
  const expenses = transactions.filter((t) => t.type === "expense");
  const total = expenses.reduce((sum, t) => sum + t.amount, 0);
  const catMap: Record<string, { amount: number; count: number }> = {};

  expenses.forEach((t) => {
    if (!catMap[t.category]) catMap[t.category] = { amount: 0, count: 0 };
    catMap[t.category].amount += t.amount;
    catMap[t.category].count++;
  });

  return Object.entries(catMap)
    .map(([cat, { amount, count }]) => ({
      category: cat as CategoryBreakdown["category"],
      amount,
      count,
      percentage: total > 0 ? (amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function getDashboardSummary(transactions: Transaction[]): DashboardSummary {
  const now = new Date();
  const thisMonth = transactions.filter((t) => {
    const d = new Date(t.date);
    return d >= startOfMonth(now) && d <= endOfMonth(now);
  });
  const lastMonth = transactions.filter((t) => {
    const d = new Date(t.date);
    const prev = subMonths(now, 1);
    return d >= startOfMonth(prev) && d <= endOfMonth(prev);
  });

  const sum = (txns: Transaction[], type: "income" | "expense") =>
    txns.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);

  const totalIncome = sum(transactions, "income");
  const totalExpenses = sum(transactions, "expense");
  const thisIncome = sum(thisMonth, "income");
  const thisExpenses = sum(thisMonth, "expense");
  const lastIncome = sum(lastMonth, "income");
  const lastExpenses = sum(lastMonth, "expense");

  const pctChange = (curr: number, prev: number) =>
    prev === 0 ? 0 : ((curr - prev) / prev) * 100;

  return {
    totalBalance: totalIncome - totalExpenses,
    totalIncome,
    totalExpenses,
    savingsRate: totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0,
    balanceChange: pctChange(thisIncome - thisExpenses, lastIncome - lastExpenses),
    incomeChange: pctChange(thisIncome, lastIncome),
    expensesChange: pctChange(thisExpenses, lastExpenses),
  };
}

export function applyFilters(transactions: Transaction[], filters: FilterState): Transaction[] {
  let result = [...transactions];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (t) =>
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.merchant?.toLowerCase().includes(q)
    );
  }

  if (filters.type !== "all") {
    result = result.filter((t) => t.type === filters.type);
  }

  if (filters.category !== "all") {
    result = result.filter((t) => t.category === filters.category);
  }

  if (filters.dateFrom) {
    result = result.filter((t) => new Date(t.date) >= new Date(filters.dateFrom));
  }

  if (filters.dateTo) {
    result = result.filter((t) => new Date(t.date) <= new Date(filters.dateTo));
  }

  result.sort((a, b) => {
    let cmp = 0;
    if (filters.sortBy === "date") cmp = new Date(a.date).getTime() - new Date(b.date).getTime();
    else if (filters.sortBy === "amount") cmp = a.amount - b.amount;
    else if (filters.sortBy === "category") cmp = a.category.localeCompare(b.category);
    return filters.sortOrder === "desc" ? -cmp : cmp;
  });

  return result;
}
