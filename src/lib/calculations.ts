import type {
  MonthSummary,
  SameMonthComparison,
  Transaction,
  YearComparison,
  YearSummary,
} from "./types";
import { parseYearMonth } from "./format";

function filterByMonth(
  transactions: Transaction[],
  year: number,
  month: number,
): Transaction[] {
  return transactions.filter((t) => {
    const { year: y, month: m } = parseYearMonth(t.date);
    return y === year && m === month;
  });
}

function filterByYear(transactions: Transaction[], year: number): Transaction[] {
  return transactions.filter((t) => parseYearMonth(t.date).year === year);
}

function filterByYearUpToMonth(
  transactions: Transaction[],
  year: number,
  upToMonth: number,
): Transaction[] {
  return transactions.filter((t) => {
    const { year: y, month: m } = parseYearMonth(t.date);
    return y === year && m <= upToMonth;
  });
}

function summarize(transactions: Transaction[]): Pick<MonthSummary, "income" | "expense" | "balance" | "transactionCount"> {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expense,
    balance: income - expense,
    transactionCount: transactions.length,
  };
}

export function getMonthSummary(
  transactions: Transaction[],
  year: number,
  month: number,
): MonthSummary {
  const filtered = filterByMonth(transactions, year, month);
  return { year, month, ...summarize(filtered) };
}

export function getYearSummary(transactions: Transaction[], year: number): YearSummary {
  const yearTransactions = filterByYear(transactions, year);
  const months: MonthSummary[] = [];

  for (let month = 1; month <= 12; month++) {
    months.push(getMonthSummary(transactions, year, month));
  }

  return { year, ...summarize(yearTransactions), months };
}

export function getYearToDateSummary(
  transactions: Transaction[],
  year: number,
  upToMonth: number,
): YearSummary {
  const filtered = filterByYearUpToMonth(transactions, year, upToMonth);
  const months: MonthSummary[] = [];

  for (let month = 1; month <= upToMonth; month++) {
    months.push(getMonthSummary(transactions, year, month));
  }

  return { year, ...summarize(filtered), months };
}

export function getAvailableYears(transactions: Transaction[]): number[] {
  const years = new Set(transactions.map((t) => parseYearMonth(t.date).year));
  const currentYear = new Date().getFullYear();
  years.add(currentYear);
  return Array.from(years).sort((a, b) => b - a);
}

export function compareSameMonth(
  transactions: Transaction[],
  month: number,
  years: number[],
): SameMonthComparison {
  const entries = years.map((year) => getMonthSummary(transactions, year, month));
  return { month, entries: entries.sort((a, b) => b.year - a.year) };
}

export function compareYears(
  transactions: Transaction[],
  previousYear: number,
  currentYear: number,
  upToMonth?: number,
): YearComparison {
  const currentMonth = upToMonth ?? new Date().getMonth() + 1;
  const compareMonth = Math.min(currentMonth, 12);

  const prev = getYearToDateSummary(transactions, previousYear, compareMonth);
  const curr = getYearToDateSummary(transactions, currentYear, compareMonth);

  return {
    previousYear: prev,
    currentYear: curr,
    incomeDiff: curr.income - prev.income,
    expenseDiff: curr.expense - prev.expense,
    balanceDiff: curr.balance - prev.balance,
  };
}

export function getPreviousMonth(year: number, month: number): { year: number; month: number } {
  if (month === 1) return { year: year - 1, month: 12 };
  return { year, month: month - 1 };
}

export function getCategoryBreakdownForPeriod(
  transactions: Transaction[],
  year: number,
  fromMonth: number,
  toMonth: number,
  type: "income" | "expense",
): { category: string; amount: number }[] {
  const map = new Map<string, number>();

  for (const t of transactions) {
    if (t.type !== type) continue;
    const { year: y, month: m } = parseYearMonth(t.date);
    if (y !== year || m < fromMonth || m > toMonth) continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }

  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function mergeCategoryBreakdowns(
  breakdowns: { category: string; amount: number }[][],
): { category: string; amount: number }[] {
  const map = new Map<string, number>();
  for (const breakdown of breakdowns) {
    for (const { category, amount } of breakdown) {
      map.set(category, (map.get(category) ?? 0) + amount);
    }
  }
  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function compareCategoryBreakdowns(
  current: { category: string; amount: number }[],
  previous: { category: string; amount: number }[],
): {
  category: string;
  current: number;
  previous: number;
  diff: number;
  percent: number | null;
}[] {
  const categories = new Set([
    ...current.map((c) => c.category),
    ...previous.map((c) => c.category),
  ]);

  return Array.from(categories)
    .map((category) => {
      const cur = current.find((c) => c.category === category)?.amount ?? 0;
      const prev = previous.find((c) => c.category === category)?.amount ?? 0;
      return {
        category,
        current: cur,
        previous: prev,
        diff: cur - prev,
        percent: percentChange(cur, prev),
      };
    })
    .sort((a, b) => b.current - a.current);
}

export function getCategoryBreakdown(
  transactions: Transaction[],
  year: number,
  month: number,
  type: "income" | "expense",
): { category: string; amount: number }[] {
  const filtered = filterByMonth(transactions, year, month).filter((t) => t.type === type);
  const map = new Map<string, number>();

  for (const t of filtered) {
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }

  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}
