"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Transaction, TransactionCategory, TransactionType } from "@/types";
import { useAppStore } from "@/store";

const categories: TransactionCategory[] = [
  "Food & Dining", "Transport", "Shopping", "Entertainment", "Healthcare",
  "Housing", "Utilities", "Travel", "Education", "Salary", "Freelance",
  "Investment", "Other",
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  transaction?: Transaction | null;
}

export default function TransactionModal({ isOpen, onClose, transaction }: Props) {
  const { addTransaction, updateTransaction } = useAppStore();

  const [form, setForm] = useState({
    description: "",
    amount: "",
    category: "Food & Dining" as TransactionCategory,
    type: "expense" as TransactionType,
    date: new Date().toISOString().split("T")[0],
    merchant: "",
  });

  useEffect(() => {
    if (transaction) {
      setForm({
        description: transaction.description,
        amount: String(transaction.amount),
        category: transaction.category,
        type: transaction.type,
        date: transaction.date.split("T")[0],
        merchant: transaction.merchant ?? "",
      });
    } else {
      setForm({
        description: "",
        amount: "",
        category: "Food & Dining",
        type: "expense",
        date: new Date().toISOString().split("T")[0],
        merchant: "",
      });
    }
  }, [transaction, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      description: form.description,
      amount: parseFloat(form.amount),
      category: form.category,
      type: form.type,
      date: new Date(form.date).toISOString(),
      merchant: form.merchant || undefined,
    };
    if (transaction) {
      updateTransaction(transaction.id, data);
    } else {
      addTransaction(data);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="card w-full max-w-md p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-[hsl(var(--text))]">
            {transaction ? "Edit Transaction" : "New Transaction"}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[hsl(var(--surface-tertiary))] text-[hsl(var(--text-muted))]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type toggle */}
          <div>
            <label className="label">Type</label>
            <div className="flex gap-2">
              {(["expense", "income"] as TransactionType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, type: t }))}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                    form.type === t
                      ? t === "income"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                        : "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30"
                      : "bg-[hsl(var(--surface-tertiary))] text-[hsl(var(--text-muted))]"
                  }`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <input
              className="input"
              placeholder="e.g. Grocery shopping"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount (₹)</label>
              <input
                className="input"
                type="number"
                placeholder="0"
                min="1"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label">Date</label>
              <input
                className="input"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select
                className="input"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as TransactionCategory }))}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Merchant (optional)</label>
              <input
                className="input"
                placeholder="e.g. Swiggy"
                value={form.merchant}
                onChange={(e) => setForm((f) => ({ ...f, merchant: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              {transaction ? "Update" : "Add Transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
