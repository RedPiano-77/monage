"use client";

import { useState } from "react";
import { TransactionForm } from "@/components/TransactionForm";
import { sortByDisplayOrder } from "@/lib/sort";
import { formatYen } from "@/lib/format";
import type { Transaction, TransactionType } from "@/lib/types";

interface TransactionLedgerProps {
  incomeList: Transaction[];
  expenseList: Transaction[];
  defaultDate: string;
  editing: Transaction | null;
  onSubmit: (data: Omit<Transaction, "id" | "sortOrder">) => void;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
  onCancelEdit: () => void;
  onReorder: (type: TransactionType, activeId: string, overId: string) => void;
  onPlaceholder?: () => void;
  onClearPlaceholders?: () => void;
  hasPlaceholders?: boolean;
}

export function TransactionLedger({
  incomeList,
  expenseList,
  defaultDate,
  editing,
  onSubmit,
  onEdit,
  onDelete,
  onCancelEdit,
  onReorder,
  onPlaceholder,
  onClearPlaceholders,
  hasPlaceholders,
}: TransactionLedgerProps) {
  const [addingType, setAddingType] = useState<TransactionType | null>(null);

  const incomeSorted = sortByDisplayOrder(incomeList);
  const expenseSorted = sortByDisplayOrder(expenseList);

  function handleSubmit(data: Omit<Transaction, "id" | "sortOrder">) {
    onSubmit(data);
    setAddingType(null);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <div className="grid grid-cols-2 border-b border-border">
        <div className="border-r border-border bg-income-soft px-4 py-3 text-center text-sm font-semibold text-income">
          収入
        </div>
        <div className="bg-expense-soft px-4 py-3 text-center text-sm font-semibold text-expense">
          支出
        </div>
      </div>

      <div className="grid grid-cols-2">
        <SortableLedgerSide
          type="income"
          transactions={incomeSorted}
          editing={editing}
          onEdit={onEdit}
          onDelete={onDelete}
          onReorder={(activeId, overId) => onReorder("income", activeId, overId)}
          borderRight
        />
        <SortableLedgerSide
          type="expense"
          transactions={expenseSorted}
          editing={editing}
          onEdit={onEdit}
          onDelete={onDelete}
          onReorder={(activeId, overId) => onReorder("expense", activeId, overId)}
        />
      </div>

      <div className="grid grid-cols-2 border-t border-border">
        <AddPanel
          type="income"
          label="収入"
          defaultDate={defaultDate}
          editing={editing}
          isAdding={addingType === "income"}
          onStartAdd={() => setAddingType("income")}
          onCancel={() => {
            setAddingType(null);
            onCancelEdit();
          }}
          onSubmit={handleSubmit}
          borderClass="border-r border-border"
          accentClass="border-income-border/60"
        />
        <AddPanel
          type="expense"
          label="支出"
          defaultDate={defaultDate}
          editing={editing}
          isAdding={addingType === "expense"}
          onStartAdd={() => setAddingType("expense")}
          onCancel={() => {
            setAddingType(null);
            onCancelEdit();
          }}
          onSubmit={handleSubmit}
          accentClass="border-expense-border/60"
          onPlaceholder={onPlaceholder}
          onClearPlaceholders={onClearPlaceholders}
          hasPlaceholders={hasPlaceholders}
        />
      </div>
    </div>
  );
}

function SortableLedgerSide({
  type,
  transactions,
  editing,
  onEdit,
  onDelete,
  onReorder,
  borderRight,
}: {
  type: TransactionType;
  transactions: Transaction[];
  editing: Transaction | null;
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
  onReorder: (activeId: string, overId: string) => void;
  borderRight?: boolean;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const amountClass =
    type === "income"
      ? "text-income"
      : "text-expense";
  const label = type === "income" ? "収入" : "支出";
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);

  function handleDrop(targetId: string) {
    if (draggingId && draggingId !== targetId) {
      onReorder(draggingId, targetId);
    }
    setDraggingId(null);
    setDragOverId(null);
  }

  return (
    <div className={`overflow-x-auto ${borderRight ? "border-r border-border" : ""}`}>
      <table className="w-full min-w-[300px] text-sm">
        <thead>
          <tr className="border-b border-border bg-border/20 text-left text-xs text-muted">
            <th className="w-8 px-1 py-2" aria-label="並べ替え" />
            <th className="px-2 py-2 font-medium">日付</th>
            <th className="px-2 py-2 font-medium">カテゴリ</th>
            <th className="px-2 py-2 font-medium">内容</th>
            <th className="px-2 py-2 text-right font-medium">金額</th>
            <th className="w-14 px-1 py-2" />
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-3 py-8 text-center text-xs text-muted">
                まだ{label}がありません
              </td>
            </tr>
          ) : (
            transactions.map((transaction) => {
              const isDragging = draggingId === transaction.id;
              const isDragOver = dragOverId === transaction.id && draggingId !== transaction.id;
              const highlight = editing?.id === transaction.id ? "bg-accent/5" : "";

              return (
                <tr
                  key={transaction.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverId(transaction.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverId === transaction.id) setDragOverId(null);
                  }}
                  onDrop={() => handleDrop(transaction.id)}
                  className={`border-b border-border/50 transition-colors ${
                    transaction.isPlaceholder ? "border-dashed bg-accent-secondary/5" : ""
                  } ${isDragging ? "opacity-40" : ""} ${
                    isDragOver ? "bg-accent/10" : transaction.isPlaceholder ? "" : "hover:bg-border/10"
                  } ${highlight}`}
                >
                  <td className="px-1 py-2.5">
                    <DragHandle
                      onDragStart={() => setDraggingId(transaction.id)}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverId(null);
                      }}
                    />
                  </td>
                  <td className="whitespace-nowrap px-2 py-2.5 tabular-nums">
                    {formatDateShort(transaction.date)}
                  </td>
                  <td className="px-2 py-2.5">
                    <span className="inline-flex items-center gap-1">
                      {transaction.category}
                      {transaction.isPlaceholder && (
                        <span className="rounded bg-accent-secondary/15 px-1 py-0.5 text-[10px] text-accent-secondary">
                          仮
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="max-w-[80px] truncate px-2 py-2.5 text-muted">
                    {transaction.memo ?? "—"}
                  </td>
                  <td
                    className={`whitespace-nowrap px-2 py-2.5 text-right tabular-nums font-medium ${amountClass}`}
                  >
                    {formatYen(transaction.amount)}
                  </td>
                  <td className="px-1 py-2.5">
                    <div className="flex justify-end gap-0.5">
                      <button
                        onClick={() => onEdit(transaction)}
                        className="rounded px-1.5 py-0.5 text-xs text-muted hover:text-foreground"
                      >
                        編
                      </button>
                      <button
                        onClick={() => onDelete(transaction.id)}
                        className="rounded px-1.5 py-0.5 text-xs text-expense hover:opacity-80"
                      >
                        削
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
        <tfoot>
          <tr className="border-t border-border bg-border/10 font-semibold">
            <td colSpan={4} className="px-3 py-3 text-right text-xs text-muted">
              合計
            </td>
            <td className={`px-2 py-3 text-right tabular-nums ${amountClass}`}>
              {formatYen(total)}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function DragHandle({
  onDragStart,
  onDragEnd,
}: {
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  return (
    <button
      type="button"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className="flex cursor-grab items-center justify-center rounded p-1 text-muted hover:bg-border/40 hover:text-foreground active:cursor-grabbing"
      aria-label="ドラッグして並べ替え"
    >
      <svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true">
        <circle cx="3" cy="3" r="1.5" />
        <circle cx="9" cy="3" r="1.5" />
        <circle cx="3" cy="8" r="1.5" />
        <circle cx="9" cy="8" r="1.5" />
        <circle cx="3" cy="13" r="1.5" />
        <circle cx="9" cy="13" r="1.5" />
      </svg>
    </button>
  );
}

function AddPanel({
  type,
  label,
  defaultDate,
  editing,
  isAdding,
  onStartAdd,
  onCancel,
  onSubmit,
  borderClass = "",
  accentClass,
  onPlaceholder,
  onClearPlaceholders,
  hasPlaceholders,
}: {
  type: TransactionType;
  label: string;
  defaultDate: string;
  editing: Transaction | null;
  isAdding: boolean;
  onStartAdd: () => void;
  onCancel: () => void;
  onSubmit: (data: Omit<Transaction, "id" | "sortOrder">) => void;
  borderClass?: string;
  accentClass: string;
  onPlaceholder?: () => void;
  onClearPlaceholders?: () => void;
  hasPlaceholders?: boolean;
}) {
  const isEditingHere = editing?.type === type;

  return (
    <div className={`p-4 ${borderClass}`}>
      {isEditingHere && editing ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted">{label}を編集</p>
          <TransactionForm
            key={editing.id}
            initial={editing}
            fixedType={type}
            defaultDate={defaultDate}
            compact
            onSubmit={onSubmit}
            onCancel={onCancel}
          />
        </div>
      ) : isAdding ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted">{label}を追加</p>
          <TransactionForm
            fixedType={type}
            defaultDate={defaultDate}
            compact
            onSubmit={onSubmit}
            onCancel={onCancel}
          />
        </div>
      ) : (
        <div className="space-y-2">
          <button
            onClick={onStartAdd}
            className={`w-full rounded-lg border border-dashed px-3 py-2 text-sm transition-colors ${accentClass} text-muted hover:bg-border/10`}
          >
            + {label}を追加
          </button>
          {type === "expense" && onPlaceholder && (
            <div className="flex flex-col gap-2">
              <button
                onClick={onPlaceholder}
                className="w-full rounded-xl border border-accent-secondary/40 bg-accent-secondary/10 px-3 py-2 text-sm text-accent-secondary transition-colors hover:bg-accent-secondary/20"
              >
                仮置き（昨月からコピー）
              </button>
              {hasPlaceholders && onClearPlaceholders && (
                <button
                  onClick={onClearPlaceholders}
                  className="w-full rounded-lg border border-border px-3 py-1.5 text-xs text-muted hover:bg-border/10"
                >
                  仮置きをすべて削除
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function formatDateShort(date: string): string {
  const [, month, day] = date.split("-");
  return `${Number(month)}/${Number(day)}`;
}
