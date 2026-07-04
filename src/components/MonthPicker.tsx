"use client";

interface MonthPickerProps {
  year: number;
  month: number;
  onChange: (year: number, month: number) => void;
  minYear?: number;
  maxYear?: number;
}

export function MonthPicker({ year, month, onChange, minYear, maxYear }: MonthPickerProps) {
  const currentYear = new Date().getFullYear();
  const from = minYear ?? currentYear - 5;
  const to = maxYear ?? currentYear + 1;

  const years = Array.from({ length: to - from + 1 }, (_, i) => to - i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="flex flex-wrap gap-2">
      <select
        value={year}
        onChange={(e) => onChange(Number(e.target.value), month)}
        className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}年
          </option>
        ))}
      </select>
      <select
        value={month}
        onChange={(e) => onChange(year, Number(e.target.value))}
        className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
      >
        {months.map((m) => (
          <option key={m} value={m}>
            {m}月
          </option>
        ))}
      </select>
    </div>
  );
}
