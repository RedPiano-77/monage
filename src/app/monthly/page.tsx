"use client";

import { useMemo, useState } from "react";
import { useTransactions } from "@/context/TransactionContext";
import { getAvailableYears, getMonthSummary } from "@/lib/calculations";

export default function MonthlyPage() {
  const { transactions, isLoaded } = useTransactions();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());

  const availableYears = useMemo(() => getAvailableYears(transactions), [transactions]);
  const years = availableYears.length > 0 ? availableYears : [now.getFullYear()];

  const yearMonths = useMemo(
    () => Array.from({ length: 12 }, (_, i) => getMonthSummary(transactions, year, i + 1)),
    [transactions, year],
  );

  const yearTotal = useMemo(() => {
    return yearMonths.reduce(
      (acc, m) => ({
        income: acc.income + m.income,
        expense: acc.expense + m.expense,
        balance: acc.balance + m.balance,
      }),
      { income: 0, expense: 0, balance: 0 },
    );
  }, [yearMonths]);

  if (!isLoaded) {
    return <p className="text-sm text-muted">読み込み中...</p>;
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">月別レポート</h1>
          <p className="mt-1 text-sm text-muted">年ごとの月別収支推移</p>
        </div>
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}年
            </option>
          ))}
        </select>
      </section>

      <section className="rounded-xl border border-border p-5">
        <h3 className="text-sm font-medium">{year}年 月別推移</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted">
                <th className="pb-2 pr-4 font-medium">月</th>
                <th className="pb-2 pr-4 font-medium">収入</th>
                <th className="pb-2 pr-4 font-medium">支出</th>
                <th className="pb-2 font-medium">収支</th>
              </tr>
            </thead>
            <tbody>
              {yearMonths.map((m) => (
                <tr key={m.month} className="border-b border-border/50">
                  <td className="py-2 pr-4">{m.month}月</td>
                  <td className="py-2 pr-4 tabular-nums text-income">
                    {m.income.toLocaleString("ja-JP")}円
                  </td>
                  <td className="py-2 pr-4 tabular-nums text-expense">
                    {m.expense.toLocaleString("ja-JP")}円
                  </td>
                  <td className="py-2 tabular-nums font-medium">
                    {m.balance.toLocaleString("ja-JP")}円
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border font-semibold">
                <td className="pt-3 pr-4">年間合計</td>
                <td className="pt-3 pr-4 tabular-nums text-income">
                  {yearTotal.income.toLocaleString("ja-JP")}円
                </td>
                <td className="pt-3 pr-4 tabular-nums text-expense">
                  {yearTotal.expense.toLocaleString("ja-JP")}円
                </td>
                <td className="pt-3 tabular-nums">{yearTotal.balance.toLocaleString("ja-JP")}円</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
