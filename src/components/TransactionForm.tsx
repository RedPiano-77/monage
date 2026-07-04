"use client";

import { useState } from "react";
import { getCategories } from "@/lib/categories";
import { todayDateInputValue } from "@/lib/format";
import type { Transaction, TransactionType } from "@/lib/types";

interface TransactionFormProps {
  initial?: Transaction;
  fixedType?: TransactionType;
  defaultDate?: string;
  compact?: boolean;
  onSubmit: (data: Omit<Transaction, "id">) => void;
  onCancel?: () => void;
}

export function TransactionForm({
  initial,
  fixedType,
  defaultDate,
  compact,
  onSubmit,
  onCancel,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(initial?.type ?? fixedType ?? "expense");
  const [date, setDate] = useState(initial?.date ?? defaultDate ?? todayDateInputValue());
  const [amount, setAmount] = useState(initial?.amount?.toString() ?? "");
  const [category, setCategory] = useState(
    initial?.category ?? getCategories(fixedType ?? "expense")[0],
  );
  const [memo, setMemo] = useState(initial?.memo ?? "");

  const activeType = fixedType ?? type;
  const categories = getCategories(activeType);

  function handleTypeChange(next: TransactionType) {
    setType(next);
    const nextCategories = getCategories(next);
    if (!nextCategories.includes(category)) {
      setCategory(nextCategories[0]);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number(amount);
    if (!date || !parsed || parsed <= 0) return;

    onSubmit({
      date,
      type: activeType,
      amount: parsed,
      category,
      memo: memo.trim() || undefined,
    });

    if (!initial) {
      setAmount("");
      setMemo("");
    }
  }

  const isIncome = activeType === "income";
  const accentClass = isIncome
    ? "bg-income hover:brightness-110"
    : "bg-expense hover:brightness-110";

  return (
    <form
      onSubmit={handleSubmit}
      className={compact ? "space-y-3" : "space-y-4 rounded-xl border border-border p-5"}
    >
      {!fixedType && (
        <div className="flex gap-2">
          {(["expense", "income"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleTypeChange(t)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                type === t
                ? t === "expense"
                  ? "bg-expense-soft text-expense"
                  : "bg-income-soft text-income"
                  : "border border-border text-muted"
              }`}
            >
              {t === "expense" ? "支出" : "収入"}
            </button>
          ))}
        </div>
      )}

      <div className={compact ? "grid gap-2" : "grid gap-4 sm:grid-cols-2"}>
        <label className="block space-y-1">
          <span className="text-xs text-muted">日付</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-muted">金額（円）</span>
          <input
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            placeholder="1000"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </label>
      </div>

      <div className={compact ? "grid gap-2 sm:grid-cols-2" : "space-y-4"}>
        <label className="block space-y-1">
          <span className="text-xs text-muted">カテゴリ</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-muted">メモ（任意）</span>
          <input
            type="text"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="スーパーで買い物"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </label>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors ${accentClass}`}
        >
          {initial ? "更新する" : "追加する"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-border px-4 py-2 text-sm text-muted"
          >
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}
