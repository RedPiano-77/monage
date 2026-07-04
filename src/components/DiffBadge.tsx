"use client";

import { formatPercent, formatYen } from "@/lib/format";

interface DiffBadgeProps {
  label: string;
  diff: number;
  percent?: number | null;
  invertColor?: boolean;
}

export function DiffBadge({ label, diff, percent, invertColor }: DiffBadgeProps) {
  const isPositive = diff > 0;
  const isNegative = diff < 0;

  let colorClass = "text-muted";
  if (isPositive) {
    colorClass = invertColor
      ? "text-expense"
      : "text-income";
  } else if (isNegative) {
    colorClass = invertColor
      ? "text-income"
      : "text-expense";
  }

  const sign = diff > 0 ? "+" : "";

  return (
    <div className="rounded-lg border border-border px-4 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 text-lg font-semibold tabular-nums ${colorClass}`}>
        {sign}
        {formatYen(diff)}
      </p>
      {percent != null && (
        <p className={`mt-0.5 text-xs tabular-nums ${colorClass}`}>
          {formatPercent(percent)}
        </p>
      )}
    </div>
  );
}
