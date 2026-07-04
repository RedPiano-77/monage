import { formatYen } from "@/lib/format";
import { getCategoryColor } from "@/lib/categories";

interface CategorySummaryTableProps {
  title: string;
  breakdown: { category: string; amount: number }[];
  total: number;
  variant?: "income" | "expense";
}

export function CategorySummaryTable({
  title,
  breakdown,
  total,
  variant = "expense",
}: CategorySummaryTableProps) {
  const amountClass =
    variant === "income"
      ? "text-income"
      : "text-expense";

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <h3 className="text-sm font-medium">{title}</h3>
      {breakdown.length === 0 ? (
        <p className="mt-4 text-sm text-muted">データがありません</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted">
                <th className="pb-2 pr-3 font-medium">カテゴリ</th>
                <th className="pb-2 pr-3 text-right font-medium">金額</th>
                <th className="pb-2 text-right font-medium">割合</th>
              </tr>
            </thead>
            <tbody>
              {breakdown.map((item, index) => {
                const pct = total > 0 ? ((item.amount / total) * 100).toFixed(1) : "0.0";
                return (
                  <tr key={item.category} className="border-b border-border/50">
                    <td className="py-2 pr-3">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: getCategoryColor(item.category, index) }}
                        />
                        {item.category}
                      </span>
                    </td>
                    <td className={`py-2 pr-3 text-right tabular-nums ${amountClass}`}>
                      {formatYen(item.amount)}
                    </td>
                    <td className="py-2 text-right tabular-nums text-muted">{pct}%</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <td className="pt-3 pr-3">合計</td>
                <td className={`pt-3 pr-3 text-right tabular-nums ${amountClass}`}>
                  {formatYen(total)}
                </td>
                <td className="pt-3 text-right tabular-nums text-muted">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
