import { formatYen } from "@/lib/format";

interface SummaryCardProps {
  label: string;
  amount: number;
  variant?: "default" | "income" | "expense" | "balance";
  sublabel?: string;
}

const variantStyles = {
  default: "text-foreground",
  income: "text-income",
  expense: "text-expense",
  balance: "text-accent-secondary",
};

const variantBg = {
  default: "bg-surface",
  income: "bg-income-soft border-income-border/50",
  expense: "bg-expense-soft border-expense-border/50",
  balance: "bg-accent-secondary/10 border-accent-secondary/30",
};

export function SummaryCard({
  label,
  amount,
  variant = "default",
  sublabel,
}: SummaryCardProps) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm transition-transform hover:-translate-y-0.5 ${variantBg[variant]}`}
    >
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-1 text-2xl font-bold tabular-nums ${variantStyles[variant]}`}>
        {formatYen(amount)}
      </p>
      {sublabel && <p className="mt-1 text-xs text-muted">{sublabel}</p>}
    </div>
  );
}
