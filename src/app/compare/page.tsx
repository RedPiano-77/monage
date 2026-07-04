"use client";

import { useMemo, useState } from "react";
import { CategoryCompareTable } from "@/components/CategoryCompareTable";
import { MonthSelect } from "@/components/MonthSelect";
import { PieChart } from "@/components/PieChart";
import { useTransactions } from "@/context/TransactionContext";
import {
  compareCategoryBreakdowns,
  compareYears,
  getCategoryBreakdown,
  getCategoryBreakdownForPeriod,
  getMonthSummary,
  getPreviousMonth,
  percentChange,
} from "@/lib/calculations";
import { buildExpenseCategoryPie } from "@/lib/chart-data";
import { formatMonth, formatPercent, formatYen } from "@/lib/format";

type CompareMode = "lastMonth" | "yearOverYear" | "fullYearVsYtd";
type YoYView = "monthly" | "cumulative";

export default function ComparePage() {
  const { transactions, isLoaded } = useTransactions();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const previousYear = currentYear - 1;

  const [mode, setMode] = useState<CompareMode>("lastMonth");
  const [yoyView, setYoyView] = useState<YoYView>("monthly");
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const prevMonth = getPreviousMonth(currentYear, currentMonth);

  const lastMonthData = useMemo(() => {
    const current = getCategoryBreakdown(transactions, currentYear, currentMonth, "expense");
    const previous = getCategoryBreakdown(transactions, prevMonth.year, prevMonth.month, "expense");
    return {
      rows: compareCategoryBreakdowns(current, previous),
      currentPie: buildExpenseCategoryPie(current),
      previousPie: buildExpenseCategoryPie(previous),
    };
  }, [transactions, currentYear, currentMonth, prevMonth]);

  const monthlyOverview = useMemo(
    () =>
      Array.from({ length: currentMonth }, (_, i) => {
        const m = i + 1;
        const prev = getMonthSummary(transactions, previousYear, m);
        const curr = getMonthSummary(transactions, currentYear, m);
        return {
          month: m,
          previousExpense: prev.expense,
          currentExpense: curr.expense,
          diff: curr.expense - prev.expense,
          percent: percentChange(curr.expense, prev.expense),
        };
      }),
    [transactions, previousYear, currentYear, currentMonth],
  );

  const yoyMonthlyData = useMemo(() => {
    const current = getCategoryBreakdown(transactions, currentYear, selectedMonth, "expense");
    const previous = getCategoryBreakdown(transactions, previousYear, selectedMonth, "expense");
    return {
      rows: compareCategoryBreakdowns(current, previous),
      currentPie: buildExpenseCategoryPie(current),
      previousPie: buildExpenseCategoryPie(previous),
      currentTotal: getMonthSummary(transactions, currentYear, selectedMonth).expense,
      previousTotal: getMonthSummary(transactions, previousYear, selectedMonth).expense,
    };
  }, [transactions, currentYear, previousYear, selectedMonth]);

  const yoyCumulativeData = useMemo(() => {
    const current = getCategoryBreakdownForPeriod(
      transactions,
      currentYear,
      1,
      currentMonth,
      "expense",
    );
    const previous = getCategoryBreakdownForPeriod(
      transactions,
      previousYear,
      1,
      currentMonth,
      "expense",
    );
    const yearCompare = compareYears(transactions, previousYear, currentYear, currentMonth);
    return {
      rows: compareCategoryBreakdowns(current, previous),
      currentPie: buildExpenseCategoryPie(current),
      previousPie: buildExpenseCategoryPie(previous),
      yearCompare,
    };
  }, [transactions, currentYear, previousYear, currentMonth]);

  const fullYearVsYtdData = useMemo(() => {
    const previous = getCategoryBreakdownForPeriod(
      transactions,
      previousYear,
      1,
      12,
      "expense",
    );
    const current = getCategoryBreakdownForPeriod(
      transactions,
      currentYear,
      1,
      currentMonth,
      "expense",
    );
    const prevTotal = getCategoryBreakdownForPeriod(
      transactions,
      previousYear,
      1,
      12,
      "expense",
    ).reduce((s, c) => s + c.amount, 0);
    const currTotal = current.reduce((s, c) => s + c.amount, 0);
    return {
      rows: compareCategoryBreakdowns(current, previous),
      currentPie: buildExpenseCategoryPie(current),
      previousPie: buildExpenseCategoryPie(previous),
      prevTotal,
      currTotal,
      diff: currTotal - prevTotal,
    };
  }, [transactions, previousYear, currentYear, currentMonth]);

  if (!isLoaded) {
    return <p className="text-sm text-muted">読み込み中...</p>;
  }

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold">比較分析</h1>
        <p className="mt-1 text-sm text-muted">支出カテゴリ別の比較（表と円グラフ）</p>
      </section>

      <div className="flex flex-wrap gap-2">
        <ModeButton
          active={mode === "lastMonth"}
          onClick={() => setMode("lastMonth")}
          label="昨月との比較"
        />
        <ModeButton
          active={mode === "yearOverYear"}
          onClick={() => setMode("yearOverYear")}
          label="昨年 vs 今年"
        />
        <ModeButton
          active={mode === "fullYearVsYtd"}
          onClick={() => setMode("fullYearVsYtd")}
          label={`昨年1年間 vs 今年1〜${currentMonth}月`}
        />
      </div>

      {mode === "lastMonth" && (
        <CompareSection
          title={`${formatMonth(currentYear, currentMonth)} vs ${formatMonth(prevMonth.year, prevMonth.month)}`}
          rows={lastMonthData.rows}
          currentLabel="今月"
          previousLabel="昨月"
          currentPie={lastMonthData.currentPie}
          previousPie={lastMonthData.previousPie}
          currentPieTitle="今月の支出"
          previousPieTitle="昨月の支出"
        />
      )}

      {mode === "yearOverYear" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <SubModeButton
              active={yoyView === "monthly"}
              onClick={() => setYoyView("monthly")}
              label="月別比較"
            />
            <SubModeButton
              active={yoyView === "cumulative"}
              onClick={() => setYoyView("cumulative")}
              label={`累計（1〜${currentMonth}月）`}
            />
            {yoyView === "monthly" && (
              <MonthSelect
                month={selectedMonth}
                onChange={setSelectedMonth}
                maxMonth={currentMonth}
              />
            )}
          </div>

          {yoyView === "monthly" && (
            <>
              <MonthlyOverviewTable
                rows={monthlyOverview}
                selectedMonth={selectedMonth}
                onSelectMonth={setSelectedMonth}
                previousYear={previousYear}
                currentYear={currentYear}
              />
              <CompareSection
                title={`${formatMonth(previousYear, selectedMonth)} vs ${formatMonth(currentYear, selectedMonth)}`}
                rows={yoyMonthlyData.rows}
                currentLabel={`${currentYear}年${selectedMonth}月`}
                previousLabel={`${previousYear}年${selectedMonth}月`}
                currentPie={yoyMonthlyData.currentPie}
                previousPie={yoyMonthlyData.previousPie}
                currentPieTitle={`${currentYear}年${selectedMonth}月`}
                previousPieTitle={`${previousYear}年${selectedMonth}月`}
                summary={
                  <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-border p-5 text-sm">
                    <SummaryBlock
                      label={`${previousYear}年${selectedMonth}月`}
                      amount={yoyMonthlyData.previousTotal}
                    />
                    <SummaryBlock
                      label={`${currentYear}年${selectedMonth}月`}
                      amount={yoyMonthlyData.currentTotal}
                    />
                    <SummaryBlock
                      label="支出の差"
                      amount={yoyMonthlyData.currentTotal - yoyMonthlyData.previousTotal}
                      highlight
                    />
                  </div>
                }
              />
            </>
          )}

          {yoyView === "cumulative" && (
            <>
              <section className="grid gap-4 sm:grid-cols-3 rounded-xl border border-border p-5 text-sm">
                <SummaryBlock
                  label={`${previousYear}年（1〜${currentMonth}月）`}
                  amount={yoyCumulativeData.yearCompare.previousYear.expense}
                />
                <SummaryBlock
                  label={`${currentYear}年（1〜${currentMonth}月）`}
                  amount={yoyCumulativeData.yearCompare.currentYear.expense}
                />
                <SummaryBlock
                  label="支出の差"
                  amount={yoyCumulativeData.yearCompare.expenseDiff}
                  highlight
                />
              </section>
              <CompareSection
                title={`${previousYear}年 vs ${currentYear}年（1〜${currentMonth}月 累計）`}
                rows={yoyCumulativeData.rows}
                currentLabel={`${currentYear}年`}
                previousLabel={`${previousYear}年`}
                currentPie={yoyCumulativeData.currentPie}
                previousPie={yoyCumulativeData.previousPie}
                currentPieTitle={`${currentYear}年（累計）`}
                previousPieTitle={`${previousYear}年（累計）`}
              />
            </>
          )}
        </div>
      )}

      {mode === "fullYearVsYtd" && (
        <>
          <section className="grid gap-4 sm:grid-cols-3 rounded-xl border border-border p-5 text-sm">
            <SummaryBlock
              label={`${previousYear}年（1〜12月・通年）`}
              amount={fullYearVsYtdData.prevTotal}
            />
            <SummaryBlock
              label={`${currentYear}年（1〜${currentMonth}月）`}
              amount={fullYearVsYtdData.currTotal}
            />
            <SummaryBlock label="支出の差" amount={fullYearVsYtdData.diff} highlight />
          </section>
          <CompareSection
            title={`${previousYear}年 通年 vs ${currentYear}年 1〜${currentMonth}月`}
            rows={fullYearVsYtdData.rows}
            currentLabel={`${currentYear}年（1〜${currentMonth}月）`}
            previousLabel={`${previousYear}年（通年）`}
            currentPie={fullYearVsYtdData.currentPie}
            previousPie={fullYearVsYtdData.previousPie}
            currentPieTitle={`${currentYear}年 1〜${currentMonth}月`}
            previousPieTitle={`${previousYear}年 通年`}
          />
          <p className="text-xs text-muted">
            ※ 昨年は12ヶ月分、今年は{currentMonth}月までの期間で比較しています。期間が異なるため参考値としてご覧ください。
          </p>
        </>
      )}
    </div>
  );
}

function MonthlyOverviewTable({
  rows,
  selectedMonth,
  onSelectMonth,
  previousYear,
  currentYear,
}: {
  rows: {
    month: number;
    previousExpense: number;
    currentExpense: number;
    diff: number;
    percent: number | null;
  }[];
  selectedMonth: number;
  onSelectMonth: (month: number) => void;
  previousYear: number;
  currentYear: number;
}) {
  return (
    <div className="rounded-xl border border-border p-5">
      <h3 className="text-sm font-medium">月別支出の比較一覧</h3>
      <p className="mt-1 text-xs text-muted">行をクリックすると、その月のカテゴリ別詳細を表示します</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted">
              <th className="pb-2 pr-4 font-medium">月</th>
              <th className="pb-2 pr-4 text-right font-medium">{previousYear}年</th>
              <th className="pb-2 pr-4 text-right font-medium">{currentYear}年</th>
              <th className="pb-2 pr-4 text-right font-medium">差額</th>
              <th className="pb-2 text-right font-medium">増減率</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.month}
                onClick={() => onSelectMonth(row.month)}
                className={`cursor-pointer border-b border-border/50 transition-colors hover:bg-border/10 ${
                  selectedMonth === row.month ? "bg-accent/10" : ""
                }`}
              >
                <td className="py-2.5 pr-4 font-medium">{row.month}月</td>
                <td className="py-2.5 pr-4 text-right tabular-nums text-muted">
                  {formatYen(row.previousExpense)}
                </td>
                <td className="py-2.5 pr-4 text-right tabular-nums text-expense">
                  {formatYen(row.currentExpense)}
                </td>
                <td
                  className={`py-2.5 pr-4 text-right tabular-nums ${
                    row.diff > 0
                      ? "text-expense"
                      : row.diff < 0
                        ? "text-income"
                        : "text-muted"
                  }`}
                >
                  {row.diff >= 0 ? "+" : ""}
                  {formatYen(row.diff)}
                </td>
                <td className="py-2.5 text-right tabular-nums text-muted">
                  {row.percent != null ? formatPercent(row.percent) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CompareSection({
  title,
  rows,
  currentLabel,
  previousLabel,
  currentPie,
  previousPie,
  currentPieTitle,
  previousPieTitle,
  summary,
}: {
  title: string;
  rows: ReturnType<typeof compareCategoryBreakdowns>;
  currentLabel: string;
  previousLabel: string;
  currentPie: ReturnType<typeof buildExpenseCategoryPie>;
  previousPie: ReturnType<typeof buildExpenseCategoryPie>;
  currentPieTitle: string;
  previousPieTitle: string;
  summary?: React.ReactNode;
}) {
  return (
    <section className="space-y-6">
      <h2 className="text-lg font-medium">{title}</h2>
      {summary}
      <CategoryCompareTable
        title="支出カテゴリ別比較"
        rows={rows}
        currentLabel={currentLabel}
        previousLabel={previousLabel}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border p-5">
          <PieChart slices={currentPie} title={currentPieTitle} />
        </div>
        <div className="rounded-xl border border-border p-5">
          <PieChart slices={previousPie} title={previousPieTitle} />
        </div>
      </div>
    </section>
  );
}

function ModeButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-gradient-to-r from-accent to-accent-secondary text-white shadow-sm"
          : "border border-border bg-surface text-muted hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

function SubModeButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
        active
          ? "bg-gradient-to-r from-accent/15 to-accent-secondary/15 font-medium text-accent"
          : "border border-border bg-surface text-muted hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

function SummaryBlock({
  label,
  amount,
  highlight,
}: {
  label: string;
  amount: number;
  highlight?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p
        className={`mt-1 text-lg font-semibold tabular-nums ${
          highlight
            ? amount > 0
              ? "text-expense"
              : amount < 0
                ? "text-income"
                : "text-foreground"
            : "text-foreground"
        }`}
      >
        {amount >= 0 && highlight ? "+" : ""}
        {amount.toLocaleString("ja-JP")}円
      </p>
    </div>
  );
}
