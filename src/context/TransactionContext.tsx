"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { parseYearMonth, toDateInputValue } from "@/lib/format";
import { getPreviousMonth } from "@/lib/calculations";
import { nextSortOrder, reorderGroup, sortByDisplayOrder } from "@/lib/sort";
import { createId, loadTransactions, saveTransactions } from "@/lib/storage";
import type { Transaction, TransactionType } from "@/lib/types";

type TransactionInput = Omit<Transaction, "id" | "sortOrder">;

interface TransactionContextValue {
  transactions: Transaction[];
  isLoaded: boolean;
  addTransaction: (input: TransactionInput) => void;
  updateTransaction: (id: string, input: TransactionInput) => void;
  deleteTransaction: (id: string) => void;
  reorderTransactions: (
    type: TransactionType,
    year: number,
    month: number,
    activeId: string,
    overId: string,
  ) => void;
  addPlaceholdersFromLastMonth: (year: number, month: number) => number;
  clearPlaceholders: (year: number, month: number) => void;
}

const TransactionContext = createContext<TransactionContextValue | null>(null);

function isSameGroup(
  transaction: Transaction,
  type: TransactionType,
  year: number,
  month: number,
): boolean {
  const { year: y, month: m } = parseYearMonth(transaction.date);
  return transaction.type === type && y === year && m === month;
}

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setTransactions(loadTransactions());
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveTransactions(transactions);
    }
  }, [transactions, isLoaded]);

  const addTransaction = useCallback((input: TransactionInput) => {
    setTransactions((prev) => {
      const { year, month } = parseYearMonth(input.date);
      const group = prev.filter((t) => isSameGroup(t, input.type, year, month));
      return [
        ...prev,
        {
          ...input,
          id: createId(),
          sortOrder: nextSortOrder(group),
        },
      ];
    });
  }, []);

  const updateTransaction = useCallback((id: string, input: TransactionInput) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...input, id } : t)),
    );
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const reorderTransactions = useCallback(
    (type: TransactionType, year: number, month: number, activeId: string, overId: string) => {
      setTransactions((prev) => {
        const group = sortByDisplayOrder(
          prev.filter((t) => isSameGroup(t, type, year, month)),
        );
        const others = prev.filter((t) => !isSameGroup(t, type, year, month));
        const reordered = reorderGroup(group, activeId, overId);
        return [...others, ...reordered];
      });
    },
    [],
  );

  const addPlaceholdersFromLastMonth = useCallback(
    (year: number, month: number): number => {
      const prevMonth = getPreviousMonth(year, month);

      setTransactions((current) => {
        const lastMonthExpenses = sortByDisplayOrder(
          current.filter((t) =>
            isSameGroup(t, "expense", prevMonth.year, prevMonth.month),
          ),
        );

        if (lastMonthExpenses.length === 0) return current;

        const base = current.filter(
          (t) => !(isSameGroup(t, "expense", year, month) && t.isPlaceholder),
        );
        const currentGroup = base.filter((t) => isSameGroup(t, "expense", year, month));
        let order = nextSortOrder(currentGroup);

        const placeholders: Transaction[] = lastMonthExpenses.map((t) => {
          const [, , day] = t.date.split("-");
          const item: Transaction = {
            id: createId(),
            type: "expense",
            date: toDateInputValue(year, month, Number(day) || 1),
            amount: t.amount,
            category: t.category,
            memo: t.memo ? `（仮）${t.memo}` : "（仮置き）",
            isPlaceholder: true,
            sortOrder: order++,
          };
          return item;
        });

        return [...base, ...placeholders];
      });

      const lastMonthCount = transactions.filter((t) =>
        isSameGroup(t, "expense", prevMonth.year, prevMonth.month),
      ).length;
      return lastMonthCount;
    },
    [transactions],
  );

  const clearPlaceholders = useCallback((year: number, month: number) => {
    setTransactions((prev) =>
      prev.filter(
        (t) => !(isSameGroup(t, "expense", year, month) && t.isPlaceholder),
      ),
    );
  }, []);

  const value = useMemo(
    () => ({
      transactions,
      isLoaded,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      reorderTransactions,
      addPlaceholdersFromLastMonth,
      clearPlaceholders,
    }),
    [
      transactions,
      isLoaded,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      reorderTransactions,
      addPlaceholdersFromLastMonth,
      clearPlaceholders,
    ],
  );

  return (
    <TransactionContext.Provider value={value}>{children}</TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error("useTransactions must be used within TransactionProvider");
  }
  return context;
}
