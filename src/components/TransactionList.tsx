"use client";

import { formatYen } from "@/lib/format";
import type { Transaction } from "@/lib/types";

interface TransactionListProps {
  transactions: Transaction[];
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (id: string) => void;
}

export function TransactionList({ transactions, onEdit, onDelete }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
        まだ取引がありません。上のフォームから登録してください。
      </div>
    );
  }

  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <ul className="divide-y divide-border rounded-xl border border-border">
      {sorted.map((t) => (
        <li key={t.id} className="flex items-center gap-4 px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className={`rounded px-1.5 py-0.5 text-xs font-medium ${
                  t.type === "income"
                    ? "bg-income-soft text-income"
                    : "bg-expense-soft text-expense"
                }`}
              >
                {t.type === "income" ? "収入" : "支出"}
              </span>
              <span className="text-sm font-medium">{t.category}</span>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted">
              {t.date}
              {t.memo ? ` · ${t.memo}` : ""}
            </p>
          </div>
          <span
            className={`shrink-0 tabular-nums text-sm font-semibold ${
              t.type === "income"
                ? "text-income"
                : "text-expense"
            }`}
          >
            {t.type === "income" ? "+" : "-"}
            {formatYen(t.amount)}
          </span>
          {(onEdit || onDelete) && (
            <div className="flex shrink-0 gap-1">
              {onEdit && (
                <button
                  onClick={() => onEdit(t)}
                  className="rounded px-2 py-1 text-xs text-muted hover:text-foreground"
                >
                  編集
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(t.id)}
                  className="rounded px-2 py-1 text-xs text-expense hover:opacity-80"
                >
                  削除
                </button>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
