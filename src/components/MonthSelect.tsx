"use client";

interface MonthSelectProps {
  month: number;
  onChange: (month: number) => void;
  maxMonth?: number;
}

export function MonthSelect({ month, onChange, maxMonth = 12 }: MonthSelectProps) {
  const months = Array.from({ length: maxMonth }, (_, i) => i + 1);

  return (
    <select
      value={month}
      onChange={(e) => onChange(Number(e.target.value))}
      className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
    >
      {months.map((m) => (
        <option key={m} value={m}>
          {m}月
        </option>
      ))}
    </select>
  );
}
