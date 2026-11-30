"use client";

import { useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { useStore } from "@/lib/store/store";
import type { CategoryId } from "@/lib/types";
import { ButtonLink } from "@/components/ui/Button";
import { FeedSkeleton } from "./FeedSkeleton";
import { ReviewCard } from "./ReviewCard";

type Sort = "recent" | "top" | CategoryId;

const SORTS: { id: Sort; label: string }[] = [
  { id: "recent", label: "Recientes" },
  { id: "top", label: "Mejor valoradas" },
  ...CATEGORIES.map((c) => ({ id: c.id as Sort, label: `Por ${c.short.toLowerCase()}` })),
];

export function FeedView() {
  const { reviews, hydrated } = useStore();
  const [sort, setSort] = useState<Sort>("recent");

  const sorted = useMemo(() => {
    const list = [...reviews];
    const byDate = (a: (typeof list)[number], b: (typeof list)[number]) => b.createdAt.localeCompare(a.createdAt);
    if (sort === "recent") return list.sort(byDate);
    if (sort === "top") return list.sort((a, b) => b.overall - a.overall || byDate(a, b));
    return list.sort((a, b) => b.ratings[sort].score - a.ratings[sort].score || byDate(a, b));
  }, [reviews, sort]);

  return (
    <section aria-labelledby="feed-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="feed-title" className="font-display text-4xl font-black">
          Lo último de la comunidad
        </h2>
        <label className="flex items-center gap-2 text-sm text-muted">
          Ordenar
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="h-10 rounded-box bg-raised px-3 text-[15px] font-medium text-ink"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6">
        {!hydrated ? (
          <FeedSkeleton />
        ) : sorted.length === 0 ? (
          <div className="rounded-box bg-surface p-8">
            <p className="text-lg">Todavía no hay reseñas.</p>
            <ButtonLink href="/buscar" className="mt-4">
              Buscar una película
            </ButtonLink>
          </div>
        ) : (
          <div className="grid gap-4">
            {sorted.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
