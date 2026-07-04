"use client";

import { useMemo, useState } from "react";
import { CategorySummaryTable } from "@/components/CategorySummaryTable";
import { MonthPicker } from "@/components/MonthPicker";
import { PieChart } from "@/components/PieChart";
import { TransactionLedger } from "@/components/TransactionLedger";
import { useTransactions } from "@/context/TransactionContext";
import { getAvailableYears, getCategoryBreakdown } from "@/lib/calculations";
import { buildIncomeAllocationPie, buildIncomeCategoryPie } from "@/lib/chart-data";
import { sortByDisplayOrder } from "@/lib/sort";
import { formatYen, parseYearMonth, toDateInputValue } from "@/lib/format";
import type { Transaction } from "@/lib/types";

export default function TransactionsPage() {
  const {
    transactions,
    isLoaded,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    reorderTransactions,
    addPlaceholdersFromLastMonth,
    clearPlaceholders,
  } = useTransactions();
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(() => today.getFullYear());
  const [month, setMonth] = useState(() => today.getMonth() + 1);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const availableYears = useMemo(() => getAvailableYears(transactions), [transactions]);
  const minYear = availableYears.length > 0 ? Math.min(...availableYears) : today.getFullYear() - 5;

  const filtered = useMemo(
    () =>
      transactions.filter((t) => {
        const { year: y, month: m } = parseYearMonth(t.date);
        return y === year && m === month;
      }),
    [transactions, year, month],
  );

  const incomeList = useMemo(
    () => sortByDisplayOrder(filtered.filter((t) => t.type === "income")),
    [filtered],
  );
  const expenseList = useMemo(
    () => sortByDisplayOrder(filtered.filter((t) => t.type === "expense")),
    [filtered],
  );

  const incomeTotal = incomeList.reduce((sum, t) => sum + t.amount, 0);
  const expenseTotal = expenseList.reduce((sum, t) => sum + t.amount, 0);
  const balance = incomeTotal - expenseTotal;
  const hasPlaceholders = expenseList.some((t) => t.isPlaceholder);

  const incomeBreakdown = useMemo(
    () => getCategoryBreakdown(transactions, year, month, "income"),
    [transactions, year, month],
  );
  const expenseBreakdown = useMemo(
    () => getCategoryBreakdown(transactions, year, month, "expense"),
    [transactions, year, month],
  );

  const allocationPie = useMemo(
    () => buildIncomeAllocationPie(incomeTotal, expenseBreakdown),
    [incomeTotal, expenseBreakdown],
  );
  const incomePie = useMemo(
    () => buildIncomeCategoryPie(incomeBreakdown),
    [incomeBreakdown],
  );

  const defaultDate = useMemo(() => {
    const isCurrentMonth = year === today.getFullYear() && month === today.getMonth() + 1;
    const day = isCurrentMonth ? today.getDate() : 1;
    return toDateInputValue(year, month, day);
  }, [year, month, today]);

  function handleSubmit(data: Omit<Transaction, "id" | "sortOrder">) {
    if (editing) {
      updateTransaction(editing.id, { ...data, isPlaceholder: editing.isPlaceholder });
      setEditing(null);
    } else {
      addTransaction(data);
    }
  }

  function handleEdit(t: Transaction) {
    setEditing(t);
    const { year: y, month: m } = parseYearMonth(t.date);
    setYear(y);
    setMonth(m);
  }

  function handleDelete(id: string) {
    if (confirm("この取引を削除しますか？")) {
      deleteTransaction(id);
      if (editing?.id === id) setEditing(null);
    }
  }

  function handlePlaceholder() {
    const count = addPlaceholdersFromLastMonth(year, month);
    if (count === 0) {
      alert("昨月の支出データがありません。");
    }
  }

  if (!isLoaded) {
    return <p className="text-sm text-muted">読み込み中...</p>;
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">入出金登録</h1>
          <p className="mt-1 text-sm text-muted">
            左に収入、右に支出。ドラッグで並べ替え、仮置きで昨月分を一時コピーできます
          </p>
        </div>
        <MonthPicker
          year={year}
          month={month}
          onChange={(y, m) => {
            setYear(y);
            setMonth(m);
            setEditing(null);
          }}
          minYear={minYear}
        />
      </section>

      <TransactionLedger
        incomeList={incomeList}
        expenseList={expenseList}
        defaultDate={defaultDate}
        editing={editing}
        onSubmit={handleSubmit}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onCancelEdit={() => setEditing(null)}
        onReorder={(type, activeId, overId) =>
          reorderTransactions(type, year, month, activeId, overId)
        }
        onPlaceholder={handlePlaceholder}
        onClearPlaceholders={() => {
          if (confirm("仮置きの支出をすべて削除しますか？")) {
            clearPlaceholders(year, month);
          }
        }}
        hasPlaceholders={hasPlaceholders}
      />

      <section className="rounded-2xl border border-border bg-surface px-5 py-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap gap-6">
            <SummaryItem label="収入合計" amount={incomeTotal} className="text-income" />
            <SummaryItem label="支出合計" amount={expenseTotal} className="text-expense" />
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">収支（貯金・投資）</p>
            <p className={`text-lg font-semibold tabular-nums ${balance >= 0 ? "text-accent-secondary" : "text-expense"}`}>
              {formatYen(balance)}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium">カテゴリ別集計</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <CategorySummaryTable
            title="収入カテゴリ"
            breakdown={incomeBreakdown}
            total={incomeTotal}
            variant="income"
          />
          <CategorySummaryTable
            title="支出カテゴリ"
            breakdown={expenseBreakdown}
            total={expenseTotal}
            variant="expense"
          />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <PieChart slices={allocationPie} title="収入の配分（支出＋貯金・投資）" />
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <PieChart slices={incomePie} title="収入カテゴリ" />
        </div>
      </section>
    </div>
  );
}

function SummaryItem({
  label,
  amount,
  className,
}: {
  label: string;
  amount: number;
  className: string;
}) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className={`font-semibold tabular-nums ${className}`}>{formatYen(amount)}</p>
    </div>
  );
}
