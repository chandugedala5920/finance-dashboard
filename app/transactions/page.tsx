"use client";

import { useMemo, useState } from "react";
import {
  Search, SlidersHorizontal, Plus, ArrowUpDown,
  Download, X, ChevronDown, ChevronUp
} from "lucide-react";
import { useAppStore } from "@/store";
import { applyFilters, formatCurrency } from "@/lib/utils";
import { TransactionCategory, TransactionType } from "@/types";
import TransactionRow from "@/components/ui/TransactionRow";
import TransactionModal from "@/components/ui/TransactionModal";
import EmptyState from "@/components/ui/EmptyState";
import { Transaction } from "@/types";

const categories: (TransactionCategory | "all")[] = [
  "all", "Food & Dining", "Transport", "Shopping", "Entertainment",
  "Healthcare", "Housing", "Utilities", "Travel", "Education",
  "Salary", "Freelance", "Investment", "Other",
];

export default function TransactionsPage() {
  const { transactions, filters, setFilter, resetFilters, deleteTransaction, role } = useAppStore();
  const [showFilters, setShowFilters] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTxn, setEditingTxn] = useState<Transaction | null>(null);

  const filtered = useMemo(() => applyFilters(transactions, filters), [transactions, filters]);

  const totalIncome = filtered.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpenses = filtered.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  const handleEdit = (t: Transaction) => {
    setEditingTxn(t);
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this transaction?")) deleteTransaction(id);
  };

  const handleExport = () => {
    const csv = [
      ["Date", "Description", "Category", "Type", "Amount", "Merchant"].join(","),
      ...filtered.map((t) =>
        [t.date.split("T")[0], `"${t.description}"`, t.category, t.type, t.amount, t.merchant ?? ""].join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSort = (field: typeof filters.sortBy) => {
    if (filters.sortBy === field) {
      setFilter("sortOrder", filters.sortOrder === "asc" ? "desc" : "asc");
    } else {
      setFilter("sortBy", field);
      setFilter("sortOrder", "desc");
    }
  };

  const SortIcon = ({ field }: { field: typeof filters.sortBy }) => {
    if (filters.sortBy !== field) return <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />;
    return filters.sortOrder === "desc"
      ? <ChevronDown className="w-3.5 h-3.5 text-[hsl(var(--accent))]" />
      : <ChevronUp className="w-3.5 h-3.5 text-[hsl(var(--accent))]" />;
  };

  const hasActiveFilters = filters.search || filters.type !== "all" || filters.category !== "all" || filters.dateFrom || filters.dateTo;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--text))]" style={{ fontFamily: "var(--font-display)" }}>
            Transactions
          </h1>
          <p className="text-sm text-[hsl(var(--text-muted))] mt-1">
            {filtered.length} transaction{filtered.length !== 1 ? "s" : ""} found
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="btn-secondary hidden sm:flex">
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          {role === "admin" && (
            <button
              onClick={() => { setEditingTxn(null); setModalOpen(true); }}
              className="btn-primary"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add</span>
            </button>
          )}
        </div>
      </div>

      {/* Search + filter bar */}
      <div className="card p-4 space-y-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--text-muted))]" />
            <input
              className="input pl-9"
              placeholder="Search by description, category, merchant..."
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex-shrink-0 relative ${showFilters ? "ring-2 ring-[hsl(var(--accent))]" : ""}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {hasActiveFilters && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-[hsl(var(--accent))] rounded-full" />
            )}
          </button>
          {hasActiveFilters && (
            <button onClick={resetFilters} className="btn-ghost flex-shrink-0 text-red-500 hover:bg-red-500/10">
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-[hsl(var(--border-subtle))]">
            <div>
              <label className="label">Type</label>
              <select className="input" value={filters.type} onChange={(e) => setFilter("type", e.target.value as TransactionType | "all")}>
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={filters.category} onChange={(e) => setFilter("category", e.target.value as TransactionCategory | "all")}>
                {categories.map((c) => (
                  <option key={c} value={c}>{c === "all" ? "All Categories" : c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">From</label>
              <input className="input" type="date" value={filters.dateFrom} onChange={(e) => setFilter("dateFrom", e.target.value)} />
            </div>
            <div>
              <label className="label">To</label>
              <input className="input" type="date" value={filters.dateTo} onChange={(e) => setFilter("dateTo", e.target.value)} />
            </div>
          </div>
        )}
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Shown", value: filtered.length.toString(), mono: false },
          { label: "Income", value: formatCurrency(totalIncome, true), color: "text-emerald-500" },
          { label: "Expenses", value: formatCurrency(totalExpenses, true), color: "text-red-500" },
        ].map(({ label, value, color, mono }) => (
          <div key={label} className="card px-4 py-3 text-center">
            <p className="text-xs text-[hsl(var(--text-muted))] mb-0.5">{label}</p>
            <p className={`text-sm font-semibold font-mono ${color ?? "text-[hsl(var(--text))]"}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {/* Column headers */}
        <div className="flex items-center gap-3 px-4 py-2.5 border-b border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-tertiary)/0.4)]">
          <div className="w-9 flex-shrink-0" />
          <div className="flex-1 text-xs font-medium text-[hsl(var(--text-muted))]">Description</div>
          <button
            onClick={() => toggleSort("date")}
            className="hidden sm:flex items-center gap-1 w-24 text-right text-xs font-medium text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text))]"
          >
            Date <SortIcon field="date" />
          </button>
          <button
            onClick={() => toggleSort("amount")}
            className="flex items-center gap-1 justify-end w-24 text-xs font-medium text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text))]"
          >
            Amount <SortIcon field="amount" />
          </button>
          {role === "admin" && <div className="w-16 flex-shrink-0" />}
        </div>

        {/* Rows */}
        <div className="divide-y divide-[hsl(var(--border-subtle)/0.5)] max-h-[480px] overflow-y-auto">
          {filtered.length === 0 ? (
            <EmptyState />
          ) : (
            filtered.map((txn) => (
              <TransactionRow
                key={txn.id}
                transaction={txn}
                isAdmin={role === "admin"}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTxn(null); }}
        transaction={editingTxn}
      />
    </div>
  );
}
