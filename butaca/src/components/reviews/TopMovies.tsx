"use client";

import Link from "next/link";
import { aggregate, formatScore } from "@/lib/scoring";
import { useStore } from "@/lib/store/store";
import type { MovieSnapshot, Review } from "@/lib/types";
import { Poster } from "@/components/movies/Poster";

/** Las películas con mejor media de la comunidad, calculada con las reseñas que hay. */
export function TopMovies({ limit = 5 }: { limit?: number }) {
  const { reviews, hydrated } = useStore();
  if (!hydrated) return null;

  const groups = new Map<string, { movie: MovieSnapshot; reviews: Review[] }>();
  for (const r of reviews) {
    const g = groups.get(r.movie.id) ?? { movie: r.movie, reviews: [] };
    g.reviews.push(r);
    groups.set(r.movie.id, g);
  }
  const ranked = [...groups.values()]
    .map((g) => ({ movie: g.movie, agg: aggregate(g.reviews)! }))
    .sort((a, b) => b.agg.overall - a.agg.overall || b.agg.count - a.agg.count)
    .slice(0, limit);

  if (ranked.length === 0) return null;

  return (
    <section aria-labelledby="top-title" className="rounded-box bg-surface p-5">
      <h2 id="top-title" className="font-display text-2xl font-black">
        Mejor valoradas
      </h2>
      <ol className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3">
        {ranked.map(({ movie, agg }) => (
          <li key={movie.id}>
            <Link href={`/pelicula/${movie.id}`} className="group flex items-center gap-3">
              <Poster movie={movie} size="sm" sizes="44px" className="w-11 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold group-hover:text-amber">{movie.title}</span>
                <span className="text-sm text-muted">
                  <span className="tabular">{agg.count}</span> {agg.count === 1 ? "reseña" : "reseñas"}
                </span>
              </span>
              <span className="tabular font-display text-3xl font-black text-amber">{formatScore(agg.overall)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
