const yenFormatter = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
  maximumFractionDigits: 0,
});

export function formatYen(amount: number): string {
  return yenFormatter.format(amount);
}

export function formatMonth(year: number, month: number): string {
  return `${year}年${month}月`;
}

export function formatMonthShort(month: number): string {
  return `${month}月`;
}

export function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

export function parseYearMonth(dateStr: string): { year: number; month: number } {
  const [year, month] = dateStr.split("-").map(Number);
  return { year, month };
}

export function toDateInputValue(year: number, month: number, day = 1): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function todayDateInputValue(): string {
  const now = new Date();
  return toDateInputValue(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
