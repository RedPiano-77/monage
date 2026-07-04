"use client";

import Link from "next/link";
import { PieChart } from "@/components/PieChart";
import { SummaryCard } from "@/components/SummaryCard";
import { TransactionList } from "@/components/TransactionList";
import { useTransactions } from "@/context/TransactionContext";
import {
  compareYears,
  getCategoryBreakdown,
  getMonthSummary,
  percentChange,
} from "@/lib/calculations";
import { buildIncomeAllocationPie } from "@/lib/chart-data";
import { APP_TAGLINE } from "@/lib/branding";
import { formatMonth, formatPercent } from "@/lib/format";

export default function DashboardPage() {
  const { transactions, isLoaded } = useTransactions();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const current = getMonthSummary(transactions, year, month);
  const lastYearSame = getMonthSummary(transactions, year - 1, month);
  const yearCompare = compareYears(transactions, year - 1, year, month);

  const expenseBreakdown = getCategoryBreakdown(transactions, year, month, "expense");
  const expensePie = buildIncomeAllocationPie(current.income, expenseBreakdown);
  const recent = transactions
    .filter((t) => t.date.startsWith(`${year}-${String(month).padStart(2, "0")}`))
    .slice(0, 5);

  if (!isLoaded) {
    return <Loading />;
  }

  const expenseYoY = percentChange(current.expense, lastYearSame.expense);
  const incomeYoY = percentChange(current.income, lastYearSame.income);

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold">{formatMonth(year, month)}</h1>
        <p className="mt-1 text-sm text-muted">{APP_TAGLINE}</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <SummaryCard label="収入" amount={current.income} variant="income" />
        <SummaryCard label="支出" amount={current.expense} variant="expense" />
        <SummaryCard label="収支" amount={current.balance} variant="balance" />
      </section>

      {(current.transactionCount > 0 || lastYearSame.transactionCount > 0) &&
        (expenseYoY != null || incomeYoY != null) && (
        <section className="rounded-xl border border-border p-5">
          <h2 className="text-sm font-medium">昨年同月との比較</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {incomeYoY != null && (
              <CompareHint label="収入" percent={incomeYoY} />
            )}
            {expenseYoY != null && (
              <CompareHint label="支出" percent={expenseYoY} invert />
            )}
          </div>
          <Link href="/compare" className="mt-4 inline-block text-sm text-accent hover:underline">
            詳しい比較を見る →
          </Link>
        </section>
      )}

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <PieChart slices={expensePie} title="支出カテゴリ（今月）" />
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <h2 className="text-sm font-medium">
            年初来（{year}年1月〜{month}月）
          </h2>
          <div className="mt-4 space-y-2 text-sm">
            <Row label="収入" value={yearCompare.currentYear.income} />
            <Row label="支出" value={yearCompare.currentYear.expense} />
            <Row label="収支" value={yearCompare.currentYear.balance} bold />
            <p className="pt-2 text-xs text-muted">
              昨年同期比 収支{" "}
              <span className="font-medium text-foreground">
                {yearCompare.balanceDiff >= 0 ? "+" : ""}
                {yearCompare.balanceDiff.toLocaleString("ja-JP")}円
              </span>
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium">最近の取引</h2>
          <Link href="/transactions" className="text-sm text-accent hover:underline">
            すべて見る
          </Link>
        </div>
        <TransactionList transactions={recent} />
      </section>
    </div>
  );
}

function CompareHint({
  label,
  percent,
  invert,
}: {
  label: string;
  percent: number;
  invert?: boolean;
}) {
  const isUp = percent > 0;
  const color =
    percent === 0
      ? "text-muted"
      : invert
        ? isUp
          ? "text-expense"
          : "text-income"
        : isUp
          ? "text-income"
          : "text-expense";

  return (
    <div className="rounded-lg bg-border/30 px-4 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 text-sm font-medium tabular-nums ${color}`}>
        昨年同月比 {formatPercent(percent)}
      </p>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: number; bold?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span className={`tabular-nums ${bold ? "font-semibold" : ""}`}>
        {value.toLocaleString("ja-JP")}円
      </span>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex h-40 items-center justify-center text-sm text-muted">
      読み込み中...
    </div>
  );
}
