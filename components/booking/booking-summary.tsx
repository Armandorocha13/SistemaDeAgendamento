import { cn } from "@/lib/utils";

export interface BookingSummaryRow {
  label: string;
  value: React.ReactNode;
  isHighlighted?: boolean;
}

export function BookingSummary({ rows }: { rows: BookingSummaryRow[] }) {
  return (
    <dl className="divide-y rounded-2xl border bg-background">
      {rows.map((row) => (
        <div
          key={row.label}
          className={cn(
            "flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4",
            row.isHighlighted && "bg-sage-surface/60",
          )}
        >
          <dt className="text-sm text-muted-foreground">{row.label}</dt>
          <dd
            className={cn(
              "text-base font-semibold text-foreground sm:text-right",
              row.isHighlighted && "text-lg font-extrabold text-sage-text",
            )}
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
