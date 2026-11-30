"use client";

import { aggregate, formatScore } from "@/lib/scoring";
import { useStore } from "@/lib/store/store";
import type { MovieSnapshot } from "@/lib/types";
import { ButtonLink } from "@/components/ui/Button";
import { FeedSkeleton } from "./FeedSkeleton";
import { ReviewCard } from "./ReviewCard";
import { ScoreBars } from "./ScoreBars";

/** Medias de la comunidad y todas las reseñas de una película. */
export function MovieCommunity({ movie }: { movie: MovieSnapshot }) {
  const { reviews, hydrated, myReviewFor } = useStore();
  if (!hydrated) return <FeedSkeleton count={2} />;

  const forMovie = reviews
    .filter((r) => r.movie.id === movie.id)
    .sort((a, b) => b.likedBy.length - a.likedBy.length || b.createdAt.localeCompare(a.createdAt));
  const agg = aggregate(forMovie);
  const mine = myReviewFor(movie.id);

  return (
    <section id="resenas" aria-labelledby="resenas-title" className="scroll-mt-24">
      <div className="grid gap-6 md:grid-cols-[1fr_22rem] md:items-start">
        <div>
          <h2 id="resenas-title" className="font-display text-4xl font-black">
            {forMovie.length === 0
              ? "Sin reseñas todavía"
              : forMovie.length === 1
                ? "1 reseña"
                : `${forMovie.length} reseñas`}
          </h2>
          <p className="mt-2 max-w-prose text-muted">
            {forMovie.length === 0
              ? "Sé la primera persona en desglosar qué funciona y qué no."
              : mine
                ? "Ya has reseñado esta película. Puedes editar tu reseña cuando quieras."
                : "¿La has visto? Añade tu desglose."}
          </p>
          <ButtonLink href={`/pelicula/${movie.id}/resenar`} className="mt-4" variant={mine ? "secondary" : "primary"}>
            {mine ? "Editar mi reseña" : "Escribir reseña"}
          </ButtonLink>
        </div>

        {agg && (
          <div className="rounded-box bg-surface p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted">Media de la comunidad</span>
              <span className="tabular font-display text-6xl leading-none font-black text-amber">{formatScore(agg.overall)}</span>
            </div>
            <ScoreBars scores={agg.byCategory} labels="long" className="mt-4" />
          </div>
        )}
      </div>

      {forMovie.length > 0 && (
        <div className="mt-8 grid gap-4">
          {forMovie.map((r) => (
            <ReviewCard key={r.id} review={r} showMovie={false} />
          ))}
        </div>
      )}
    </section>
  );
}
