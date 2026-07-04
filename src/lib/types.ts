export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  amount: number;
  category: string;
  memo?: string;
  sortOrder?: number;
  isPlaceholder?: boolean;
}

export interface MonthSummary {
  year: number;
  month: number;
  income: number;
  expense: number;
  balance: number;
  transactionCount: number;
}

export interface YearSummary {
  year: number;
  income: number;
  expense: number;
  balance: number;
  months: MonthSummary[];
}

export interface SameMonthComparison {
  month: number;
  entries: MonthSummary[];
}

export interface YearComparison {
  previousYear: YearSummary;
  currentYear: YearSummary;
  incomeDiff: number;
  expenseDiff: number;
  balanceDiff: number;
}
