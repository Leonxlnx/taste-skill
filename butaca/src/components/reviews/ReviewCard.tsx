"use client";

import Link from "next/link";
import { useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { formatDate, timeAgo } from "@/lib/format";
import { useStore } from "@/lib/store/store";
import type { CategoryId, Review } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { Poster } from "@/components/movies/Poster";
import { OverallScore, ScoreBars } from "./ScoreBars";

export function ReviewCard({ review, showMovie = true }: { review: Review; showMovie?: boolean }) {
  const { getUser, user, toggleLike, deleteReview } = useStore();
  const [revealed, setRevealed] = useState(!review.containsSpoilers);
  const author = getUser(review.authorId);
  const mine = review.authorId === user.id;
  const liked = review.likedBy.includes(user.id);
  const scores = Object.fromEntries(CATEGORIES.map((c) => [c.id, review.ratings[c.id].score])) as Record<CategoryId, number>;
  const commented = CATEGORIES.filter((c) => review.ratings[c.id].comment);

  return (
    <article className="rounded-box bg-surface p-4 sm:p-6">
      <header className="flex items-start gap-4">
        {showMovie && (
          <Link href={`/pelicula/${review.movie.id}`} className="w-14 shrink-0 sm:w-16" tabIndex={-1} aria-hidden="true">
            <Poster movie={review.movie} size="sm" sizes="64px" />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          {showMovie && (
            <h3 className="font-display text-2xl leading-tight font-bold sm:text-3xl">
              <Link href={`/pelicula/${review.movie.id}`} className="hover:text-amber">
                {review.movie.title}
              </Link>
              {review.movie.year && <span className="tabular ml-2 text-lg font-semibold text-faint">{review.movie.year}</span>}
            </h3>
          )}
          <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted ${showMovie ? "mt-1" : ""}`}>
            <Avatar name={author?.name ?? "?"} size={22} />
            <span className="font-medium whitespace-nowrap text-ink">{mine ? "Tú" : (author?.name ?? "Usuario")}</span>
            <time className="whitespace-nowrap" dateTime={review.createdAt} title={formatDate(review.createdAt)}>
              {timeAgo(review.createdAt)}
            </time>
          </p>
        </div>
        <OverallScore value={review.overall} />
      </header>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_17rem]">
        <div>
          {revealed ? (
            <p className="max-w-prose text-[16px] leading-relaxed whitespace-pre-line text-ink/90">{review.body}</p>
          ) : (
            <div className="rounded-box bg-raised p-4">
              <p className="text-sm text-muted">Esta reseña cuenta detalles importantes de la trama.</p>
              <button type="button" onClick={() => setRevealed(true)} className="mt-2 text-sm font-semibold text-amber hover:underline">
                Mostrar la reseña
              </button>
            </div>
          )}

          {revealed && commented.length > 0 && (
            <details className="group mt-4">
              <summary className="cursor-pointer list-none text-sm font-semibold text-amber hover:underline">
                <span className="group-open:hidden">Ver comentarios por categoría ({commented.length})</span>
                <span className="hidden group-open:inline">Ocultar comentarios por categoría</span>
              </summary>
              <dl className="mt-3 grid gap-3">
                {commented.map((c) => (
                  <div key={c.id} className="rounded-box bg-raised p-3">
                    <dt className="text-sm font-semibold text-ink">
                      {c.label} <span className="tabular text-amber">{review.ratings[c.id].score}</span>
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted">{review.ratings[c.id].comment}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
        </div>

        <ScoreBars scores={scores} />
      </div>

      <footer className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => toggleLike(review.id)}
          disabled={mine}
          aria-pressed={liked}
          className={`inline-flex h-9 items-center gap-2 rounded-box px-3 text-sm font-semibold transition-colors disabled:cursor-default ${
            liked ? "bg-amber text-amber-ink" : "bg-raised text-muted hover:text-ink"
          }`}
        >
          {mine ? "Útil para" : liked ? "Te ha sido útil" : "Útil"}
          <span className="tabular">{review.likedBy.length}</span>
        </button>
        {mine && (
          <>
            <Link
              href={`/pelicula/${review.movie.id}/resenar`}
              className="inline-flex h-9 items-center rounded-box px-3 text-sm font-semibold text-muted hover:bg-raised hover:text-ink"
            >
              Editar
            </Link>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`¿Borrar tu reseña de ${review.movie.title}?`)) deleteReview(review.id);
              }}
              className="inline-flex h-9 items-center rounded-box px-3 text-sm font-semibold text-danger hover:bg-raised"
            >
              Borrar
            </button>
          </>
        )}
      </footer>
    </article>
  );
}
