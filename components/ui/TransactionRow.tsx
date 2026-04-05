"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Transaction } from "@/types";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { CATEGORY_COLORS } from "@/lib/mock-data";

interface Props {
  transaction: Transaction;
  isAdmin: boolean;
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
}

const categoryEmoji: Record<string, string> = {
  "Food & Dining": "🍽️",
  "Transport": "🚗",
  "Shopping": "🛍️",
  "Entertainment": "🎬",
  "Healthcare": "💊",
  "Housing": "🏠",
  "Utilities": "⚡",
  "Travel": "✈️",
  "Education": "📚",
  "Salary": "💼",
  "Freelance": "💻",
  "Investment": "📈",
  "Other": "📌",
};

export default function TransactionRow({ transaction, isAdmin, onEdit, onDelete }: Props) {
  const color = CATEGORY_COLORS[transaction.category] ?? "#94a3b8";
  const emoji = categoryEmoji[transaction.category] ?? "💰";

  return (
    <div className="flex items-center gap-3 px-4 py-3 hover:bg-[hsl(var(--surface-tertiary)/0.5)] rounded-xl transition-colors group">
      {/* Icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-base"
        style={{ backgroundColor: `${color}18` }}
      >
        {emoji}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[hsl(var(--text))] truncate">{transaction.description}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span
            className="text-xs px-1.5 py-0.5 rounded-md font-medium"
            style={{ backgroundColor: `${color}15`, color }}
          >
            {transaction.category}
          </span>
          {transaction.merchant && (
            <span className="text-xs text-[hsl(var(--text-muted))] truncate">{transaction.merchant}</span>
          )}
        </div>
      </div>

      {/* Date */}
      <div className="hidden sm:block text-xs text-[hsl(var(--text-muted))] flex-shrink-0 w-24 text-right">
        {formatDate(transaction.date, "dd MMM yy")}
      </div>

      {/* Amount */}
      <div
        className={cn(
          "text-sm font-semibold font-mono flex-shrink-0 w-24 text-right",
          transaction.type === "income" ? "text-emerald-500" : "text-red-500"
        )}
      >
        {transaction.type === "income" ? "+" : "-"}
        {formatCurrency(transaction.amount, true)}
      </div>

      {/* Admin actions */}
      {isAdmin && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => onEdit(transaction)}
            className="p-1.5 rounded-lg hover:bg-[hsl(var(--surface-tertiary))] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--accent))] transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(transaction.id)}
            className="p-1.5 rounded-lg hover:bg-red-500/10 text-[hsl(var(--text-muted))] hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
