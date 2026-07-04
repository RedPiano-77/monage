"use client";

import { formatYen } from "@/lib/format";

interface BarChartProps {
  items: { label: string; value: number; color?: string }[];
  maxValue?: number;
}

export function BarChart({ items, maxValue }: BarChartProps) {
  const max = maxValue ?? Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const width = max > 0 ? (item.value / max) * 100 : 0;
        return (
          <div key={item.label}>
            <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
              <span className="text-muted">{item.label}</span>
              <span className="tabular-nums font-medium">{formatYen(item.value)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-border/60">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${width}%`,
                  backgroundColor: item.color ?? "var(--accent)",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
