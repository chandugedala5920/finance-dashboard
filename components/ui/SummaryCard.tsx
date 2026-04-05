"use client";

import { TrendingUp, TrendingDown } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";

interface SummaryCardProps {
  title: string;
  value: number;
  change?: number;
  icon: React.ReactNode;
  accentColor?: string;
  isCurrency?: boolean;
  suffix?: string;
  delay?: number;
}

export default function SummaryCard({
  title,
  value,
  change,
  icon,
  accentColor = "hsl(var(--accent))",
  isCurrency = true,
  suffix = "",
  delay = 0,
}: SummaryCardProps) {
  const isPositive = (change ?? 0) >= 0;

  return (
    <div
      className="card p-5 animate-slide-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      <div className="flex items-start justify-between mb-4">
        <p className="text-sm font-medium text-[hsl(var(--text-secondary))]">{title}</p>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${accentColor}18`, color: accentColor }}
        >
          {icon}
        </div>
      </div>

      <p className="text-2xl font-bold text-[hsl(var(--text))] mb-2 font-mono tracking-tight">
        {isCurrency ? formatCurrency(value) : `${value.toFixed(1)}${suffix}`}
      </p>

      {change !== undefined && (
        <div
          className={cn(
            "flex items-center gap-1 text-xs font-medium",
            isPositive ? "text-emerald-500" : "text-red-500"
          )}
        >
          {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          <span>
            {isPositive ? "+" : ""}
            {change.toFixed(1)}% vs last month
          </span>
        </div>
      )}
    </div>
  );
}
