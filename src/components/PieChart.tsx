"use client";

import { formatYen } from "@/lib/format";
import type { PieSlice } from "@/lib/chart-data";

interface PieChartProps {
  slices: PieSlice[];
  size?: number;
  title?: string;
}

export function PieChart({ slices, size = 200, title }: PieChartProps) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);

  if (total === 0) {
    return (
      <div>
        {title && <p className="mb-3 text-sm font-medium">{title}</p>}
        <p className="text-sm text-muted">データがありません</p>
      </div>
    );
  }

  const gradient = buildConicGradient(slices, total);
  const holeSize = size * 0.45;

  return (
    <div>
      {title && <p className="mb-3 text-sm font-medium">{title}</p>}
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <div
            className="rounded-full"
            style={{
              width: size,
              height: size,
              background: `conic-gradient(${gradient})`,
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-background text-center"
            style={{ width: holeSize, height: holeSize }}
          >
            <span className="text-[10px] text-muted">合計</span>
            <span className="text-xs font-semibold tabular-nums">{formatCompactYen(total)}</span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          {slices.map((slice) => {
            const pct = ((slice.value / total) * 100).toFixed(1);
            return (
              <div key={slice.label} className="flex items-center gap-2 text-xs">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="min-w-0 flex-1 truncate">{slice.label}</span>
                <span className="shrink-0 tabular-nums text-muted">{pct}%</span>
                <span className="shrink-0 tabular-nums font-medium">{formatYen(slice.value)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function buildConicGradient(slices: PieSlice[], total: number): string {
  let cumulative = 0;
  const stops: string[] = [];

  for (const slice of slices) {
    const start = (cumulative / total) * 360;
    cumulative += slice.value;
    const end = (cumulative / total) * 360;
    stops.push(`${slice.color} ${start}deg ${end}deg`);
  }

  return stops.join(", ");
}

function formatCompactYen(amount: number): string {
  if (amount >= 10000) {
    return `${(amount / 10000).toFixed(1)}万`;
  }
  return `${amount.toLocaleString("ja-JP")}円`;
}
