export const EXPENSE_CATEGORIES = [
  "食費",
  "自分の昼飯代",
  "自分のお菓子等",
  "サブスク",
  "日用品",
  "通信費",
  "家関係",
  "その他",
] as const;

export const INCOME_CATEGORIES = [
  "給与",
  "副業",
  "ボーナス",
  "投資",
  "その他",
] as const;

export const SAVINGS_CATEGORY = "貯金・投資";

export const CATEGORY_COLORS: Record<string, string> = {
  食費: "#ffb347",
  自分の昼飯代: "#ffd06b",
  自分のお菓子等: "#ffe066",
  サブスク: "#d896ff",
  日用品: "#6ee7ff",
  通信費: "#74b9ff",
  家関係: "#74c0fc",
  その他: "#c8c8e0",
  給与: "#5dffc3",
  副業: "#7dfff0",
  ボーナス: "#00e5a0",
  投資: "#8ec5ff",
  [SAVINGS_CATEGORY]: "#74c0fc",
};

const FALLBACK_COLORS = [
  "#ff8ec9",
  "#ffe066",
  "#5dffe7",
  "#ff9a9a",
  "#74c0fc",
  "#ffb3de",
];

export function getCategoryColor(category: string, index = 0): string {
  return CATEGORY_COLORS[category] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

export function getCategories(type: "income" | "expense"): readonly string[] {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}
