"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { CategoryBreakdown } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { CATEGORY_COLORS } from "@/lib/mock-data";

interface Props {
  data: CategoryBreakdown[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="card !rounded-xl p-3 text-sm min-w-[160px]">
      <p className="font-medium text-[hsl(var(--text))] mb-1">{d.category}</p>
      <p className="font-mono text-[hsl(var(--text-secondary))]">{formatCurrency(d.amount)}</p>
      <p className="text-xs text-[hsl(var(--text-muted))]">{d.percentage.toFixed(1)}% of total</p>
    </div>
  );
};

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percentage }: any) => {
  if (percentage < 5) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {`${percentage.toFixed(0)}%`}
    </text>
  );
};

export default function SpendingPieChart({ data }: Props) {
  const top = data.slice(0, 8);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={top}
          cx="50%"
          cy="45%"
          outerRadius="70%"
          innerRadius="40%"
          dataKey="amount"
          nameKey="category"
          labelLine={false}
          label={renderCustomLabel}
        >
          {top.map((entry) => (
            <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] ?? "#94a3b8"} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: "11px" }}
          formatter={(value) => (
            <span style={{ color: "hsl(var(--text-secondary))" }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
