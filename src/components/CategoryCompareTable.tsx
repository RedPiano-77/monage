import { formatPercent, formatYen } from "@/lib/format";
import { getCategoryColor } from "@/lib/categories";

interface CategoryCompareTableProps {
  title: string;
  rows: {
    category: string;
    current: number;
    previous: number;
    diff: number;
    percent: number | null;
  }[];
  currentLabel: string;
  previousLabel: string;
}

export function CategoryCompareTable({
  title,
  rows,
  currentLabel,
  previousLabel,
}: CategoryCompareTableProps) {
  const currentTotal = rows.reduce((sum, r) => sum + r.current, 0);
  const previousTotal = rows.reduce((sum, r) => sum + r.previous, 0);

  return (
    <div className="rounded-xl border border-border p-5">
      <h3 className="text-sm font-medium">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted">データがありません</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted">
                <th className="pb-2 pr-3 font-medium">カテゴリ</th>
                <th className="pb-2 pr-3 text-right font-medium">{currentLabel}</th>
                <th className="pb-2 pr-3 text-right font-medium">{previousLabel}</th>
                <th className="pb-2 pr-3 text-right font-medium">差額</th>
                <th className="pb-2 text-right font-medium">増減率</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.category} className="border-b border-border/50">
                  <td className="py-2 pr-3">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: getCategoryColor(row.category, index) }}
                      />
                      {row.category}
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-expense">
                    {formatYen(row.current)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-muted">
                    {formatYen(row.previous)}
                  </td>
                  <td
                    className={`py-2 pr-3 text-right tabular-nums ${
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
                  <td className="py-2 text-right tabular-nums text-muted">
                    {row.percent != null ? formatPercent(row.percent) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <td className="pt-3 pr-3">合計</td>
                <td className="pt-3 pr-3 text-right tabular-nums text-expense">
                  {formatYen(currentTotal)}
                </td>
                <td className="pt-3 pr-3 text-right tabular-nums text-muted">
                  {formatYen(previousTotal)}
                </td>
                <td className="pt-3 pr-3 text-right tabular-nums">
                  {formatYen(currentTotal - previousTotal)}
                </td>
                <td className="pt-3 text-right tabular-nums text-muted">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
