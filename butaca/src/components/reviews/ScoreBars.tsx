import { CATEGORIES } from "@/lib/categories";
import { formatScore } from "@/lib/scoring";
import type { CategoryId } from "@/lib/types";

/** Desglose de las cinco categorías: una barra rellena por cada una, sobre 10. */
export function ScoreBars({
  scores,
  labels = "short",
  className = "",
}: {
  scores: Record<CategoryId, number>;
  labels?: "short" | "long";
  className?: string;
}) {
  return (
    <dl className={`grid gap-y-2 ${className}`}>
      {CATEGORIES.map((c) => {
        const value = scores[c.id];
        return (
          <div key={c.id} className="grid grid-cols-[6.5rem_1fr_2.25rem] items-center gap-3 sm:grid-cols-[minmax(6.5rem,auto)_1fr_2.25rem]">
            <dt className="truncate text-sm text-muted">{labels === "long" ? c.label : c.short}</dt>
            <dd className="h-2 overflow-hidden rounded-full bg-well" aria-hidden="true">
              <div className="h-full rounded-full bg-amber" style={{ width: `${(value / 10) * 100}%` }} />
            </dd>
            <dd className="tabular text-right text-sm font-semibold text-ink">
              {formatScore(value)}
              <span className="sr-only"> de 10</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function OverallScore({ value, size = "md", label = "Nota global" }: { value: number; size?: "md" | "lg"; label?: string }) {
  return (
    <div className="flex flex-col items-end leading-none" aria-label={`${label}: ${formatScore(value)} de 10`} role="img">
      <span className={`tabular font-display font-black text-amber ${size === "lg" ? "text-7xl" : "text-5xl"}`}>{formatScore(value)}</span>
      <span className="mt-1 text-xs text-faint">{label} /10</span>
    </div>
  );
}
