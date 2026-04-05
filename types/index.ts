export type Role = "admin" | "viewer";

export type TransactionCategory =
  | "Food & Dining"
  | "Transport"
  | "Shopping"
  | "Entertainment"
  | "Healthcare"
  | "Housing"
  | "Utilities"
  | "Travel"
  | "Education"
  | "Salary"
  | "Freelance"
  | "Investment"
  | "Other";

export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  date: string; // ISO string
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  description: string;
  merchant?: string;
}

export interface MonthlySummary {
  month: string; // e.g. "Jan"
  income: number;
  expenses: number;
  balance: number;
}

export interface CategoryBreakdown {
  category: TransactionCategory;
  amount: number;
  percentage: number;
  count: number;
}

export interface DashboardSummary {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  savingsRate: number;
  balanceChange: number; // % vs last month
  incomeChange: number;
  expensesChange: number;
}

export interface FilterState {
  search: string;
  type: TransactionType | "all";
  category: TransactionCategory | "all";
  dateFrom: string;
  dateTo: string;
  sortBy: "date" | "amount" | "category";
  sortOrder: "asc" | "desc";
}
