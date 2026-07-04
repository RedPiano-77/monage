import { getCategoryColor, SAVINGS_CATEGORY } from "./categories";

export interface PieSlice {
  label: string;
  value: number;
  color: string;
}

export function buildIncomeAllocationPie(
  incomeTotal: number,
  expenseBreakdown: { category: string; amount: number }[],
): PieSlice[] {
  const expenseTotal = expenseBreakdown.reduce((sum, c) => sum + c.amount, 0);
  const savings = Math.max(incomeTotal - expenseTotal, 0);

  const slices: PieSlice[] = expenseBreakdown.map((item, index) => ({
    label: item.category,
    value: item.amount,
    color: getCategoryColor(item.category, index),
  }));

  if (savings > 0) {
    slices.push({
      label: SAVINGS_CATEGORY,
      value: savings,
      color: getCategoryColor(SAVINGS_CATEGORY),
    });
  }

  return slices.filter((s) => s.value > 0);
}

export function buildExpenseCategoryPie(
  breakdown: { category: string; amount: number }[],
): PieSlice[] {
  return breakdown
    .filter((item) => item.amount > 0)
    .map((item, index) => ({
      label: item.category,
      value: item.amount,
      color: getCategoryColor(item.category, index),
    }));
}

export function buildIncomeCategoryPie(
  breakdown: { category: string; amount: number }[],
): PieSlice[] {
  return buildExpenseCategoryPie(breakdown);
}
