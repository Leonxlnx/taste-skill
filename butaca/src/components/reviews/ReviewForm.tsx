"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BODY_MIN_LENGTH, CATEGORIES } from "@/lib/categories";
import { categoryAverage, formatScore } from "@/lib/scoring";
import { useStore } from "@/lib/store/store";
import type { CategoryId, MovieSnapshot, Review } from "@/lib/types";
import { buttonClass } from "@/components/ui/Button";
import { Poster } from "@/components/movies/Poster";
import { ScorePicker } from "./ScorePicker";
import { ScoreBars } from "./ScoreBars";

type Scores = Record<CategoryId, number | null>;
type Comments = Record<CategoryId, string>;
type Errors = Partial<Record<CategoryId | "overall" | "body", string>>;

const emptyScores = (): Scores => ({ sound: null, acting: null, characters: null, technical: null, story: null });
const emptyComments = (): Comments => ({ sound: "", acting: "", characters: "", technical: "", story: "" });

const COMMENT_MAX = 600;
const BODY_MAX = 4000;

function validate(scores: Scores, overall: number | null, body: string): Errors {
  const errors: Errors = {};
  for (const c of CATEGORIES) if (scores[c.id] === null) errors[c.id] = `Puntúa ${c.label.toLowerCase()}.`;
  if (overall === null) errors.overall = "Elige una nota global.";
  const len = body.trim().length;
  if (len < BODY_MIN_LENGTH) errors.body = `Escribe al menos ${BODY_MIN_LENGTH} caracteres (llevas ${len}).`;
  return errors;
}

export function ReviewForm({ movie }: { movie: MovieSnapshot }) {
  const router = useRouter();
  const { hydrated, myReviewFor, upsertReview, user } = useStore();
  const existing = hydrated ? myReviewFor(movie.id) : undefined;

  const [scores, setScores] = useState<Scores>(emptyScores);
  const [comments, setComments] = useState<Comments>(emptyComments);
  const [overall, setOverall] = useState<number | null>(null);
  const [overallTouched, setOverallTouched] = useState(false);
  const [body, setBody] = useState("");
  const [spoilers, setSpoilers] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const loadedRef = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);

  // Si ya reseñaste esta película, el formulario la edita en lugar de duplicarla.
  useEffect(() => {
    if (!existing || loadedRef.current) return;
    loadedRef.current = true;
    setScores(Object.fromEntries(CATEGORIES.map((c) => [c.id, existing.ratings[c.id].score])) as Scores);
    setComments(Object.fromEntries(CATEGORIES.map((c) => [c.id, existing.ratings[c.id].comment ?? ""])) as Comments);
    setOverall(existing.overall);
    setOverallTouched(true);
    setBody(existing.body);
    setSpoilers(existing.containsSpoilers);
  }, [existing]);

  const ratedScores = Object.fromEntries(
    CATEGORIES.filter((c) => scores[c.id] !== null).map((c) => [c.id, { score: scores[c.id]! }]),
  );
  const suggestion = categoryAverage(ratedScores);
  const suggestedOverall = suggestion === null ? null : Math.round(suggestion);
  const effectiveOverall = overallTouched ? overall : suggestedOverall;
  const ratedCount = Object.keys(ratedScores).length;

  // Tras un primer intento fallido, los errores se actualizan mientras se corrige.
  useEffect(() => {
    if (submitted) setErrors(validate(scores, effectiveOverall, body));
  }, [submitted, scores, effectiveOverall, body]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    const found = validate(scores, effectiveOverall, body);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      summaryRef.current?.focus();
      return;
    }
    const review: Review = {
      id: existing?.id ?? `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      movie,
      authorId: user.id,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      ratings: Object.fromEntries(
        CATEGORIES.map((c) => {
          const comment = comments[c.id].trim();
          return [c.id, comment ? { score: scores[c.id]!, comment } : { score: scores[c.id]! }];
        }),
      ) as Review["ratings"],
      overall: effectiveOverall!,
      body: body.trim(),
      containsSpoilers: spoilers,
      likedBy: existing?.likedBy ?? [],
    };
    upsertReview(review);
    router.push(`/pelicula/${movie.id}#resenas`);
  }

  const errorList = Object.values(errors);
  const preview = Object.fromEntries(CATEGORIES.map((c) => [c.id, scores[c.id] ?? 0])) as Record<CategoryId, number>;

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-12">
      {/* Resumen que acompaña al formulario: la película y tu nota tomando forma. */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="flex gap-4 lg:block">
          <Poster movie={movie} className="w-24 shrink-0 lg:w-full" sizes="(min-width: 1024px) 288px, 96px" />
          <div className="lg:mt-5">
            <p className="text-sm text-muted">{existing ? "Editando tu reseña de" : "Tu reseña de"}</p>
            <h1 className="font-display text-4xl leading-none font-black text-balance">{movie.title}</h1>
            {movie.year && <p className="tabular mt-1 text-muted">{movie.year}</p>}
          </div>
        </div>
        <div className="mt-6 hidden rounded-box bg-surface p-5 lg:block">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted">Nota global</span>
            <span className="tabular font-display text-5xl font-black text-amber">
              {effectiveOverall === null ? "–" : formatScore(effectiveOverall)}
            </span>
          </div>
          <ScoreBars scores={preview} className="mt-4" />
          <p className="mt-4 text-sm text-faint">
            {ratedCount}/5 categorías puntuadas
          </p>
        </div>
      </aside>

      <form onSubmit={handleSubmit} noValidate className="grid gap-6">
        <div ref={summaryRef} tabIndex={-1} aria-live="polite" className="outline-none">
          {errorList.length > 0 && (
            <div className="rounded-box bg-danger/12 p-4 text-sm">
              <p className="font-semibold text-danger">Falta completar {errorList.length === 1 ? "un campo" : `${errorList.length} campos`}:</p>
              <ul className="mt-2 list-disc pl-5 text-ink">
                {errorList.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <p className="max-w-prose text-muted">
          Puntúa cada categoría del 1 al 10. Los comentarios por categoría son opcionales, pero son lo que hace útil una reseña.
        </p>

        {CATEGORIES.map((c) => {
          const err = errors[c.id];
          const commentId = `comment-${c.id}`;
          return (
            <fieldset key={c.id} className="rounded-box bg-surface p-4 sm:p-6">
              <legend className="sr-only">{c.label}</legend>
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-2xl font-bold sm:text-3xl" aria-hidden="true">
                  {c.label}
                </h2>
                <span className="tabular font-display text-3xl font-black text-amber" aria-hidden="true">
                  {scores[c.id] ?? ""}
                </span>
              </div>
              <p id={`prompt-${c.id}`} className="mt-1 mb-4 text-sm text-muted">
                {c.prompt}
              </p>
              <ScorePicker
                name={c.id}
                label={`${c.label}, del 1 al 10`}
                value={scores[c.id]}
                onChange={(v) => setScores((s) => ({ ...s, [c.id]: v }))}
                invalid={!!err}
                describedBy={`prompt-${c.id}${err ? ` err-${c.id}` : ""}`}
              />
              {err && (
                <p id={`err-${c.id}`} className="mt-2 text-sm text-danger">
                  {err}
                </p>
              )}
              <label htmlFor={commentId} className="mt-4 block text-sm font-medium text-muted">
                Comentario <span className="text-faint">(opcional)</span>
              </label>
              <textarea
                id={commentId}
                value={comments[c.id]}
                maxLength={COMMENT_MAX}
                rows={2}
                onChange={(e) => setComments((s) => ({ ...s, [c.id]: e.target.value }))}
                className="mt-1 w-full resize-y rounded-box bg-well px-3 py-2 text-[15px] text-ink placeholder:text-faint focus:outline-2 focus:outline-amber"
              />
            </fieldset>
          );
        })}

        <fieldset className="rounded-box bg-raised p-4 sm:p-6">
          <legend className="sr-only">Nota global y reseña</legend>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-3xl font-black sm:text-4xl" aria-hidden="true">
              Nota global
            </h2>
            <span className="tabular font-display text-5xl font-black text-amber" aria-hidden="true">
              {effectiveOverall ?? ""}
            </span>
          </div>
          <p id="overall-help" className="mt-1 mb-4 text-sm text-muted">
            {suggestion === null
              ? "Se propone sola con la media de tus categorías; puedes cambiarla."
              : overallTouched
                ? `La media de tus categorías es ${formatScore(suggestion)}.`
                : `Propuesta a partir de la media de tus categorías (${formatScore(suggestion)}). Elige otra si lo ves distinto.`}
          </p>
          <ScorePicker
            name="overall"
            label="Nota global, del 1 al 10"
            value={effectiveOverall}
            onChange={(v) => {
              setOverall(v);
              setOverallTouched(true);
            }}
            invalid={!!errors.overall}
            describedBy={`overall-help${errors.overall ? " err-overall" : ""}`}
          />
          {overallTouched && suggestedOverall !== null && suggestedOverall !== overall && (
            <button
              type="button"
              onClick={() => setOverallTouched(false)}
              className="mt-2 text-sm font-semibold text-amber hover:underline"
            >
              Usar la media ({suggestedOverall})
            </button>
          )}
          {errors.overall && (
            <p id="err-overall" className="mt-2 text-sm text-danger">
              {errors.overall}
            </p>
          )}

          <label htmlFor="body" className="mt-6 block font-semibold text-ink">
            Tu reseña
          </label>
          <p id="body-help" className="mt-1 text-sm text-muted">
            Lo que te llevas de la película, con tus palabras. Mínimo {BODY_MIN_LENGTH} caracteres.
          </p>
          <textarea
            id="body"
            value={body}
            maxLength={BODY_MAX}
            rows={7}
            required
            aria-invalid={!!errors.body || undefined}
            aria-describedby={`body-help${errors.body ? " err-body" : ""}`}
            onChange={(e) => setBody(e.target.value)}
            className="mt-2 w-full resize-y rounded-box bg-well px-3 py-3 text-[16px] leading-relaxed text-ink focus:outline-2 focus:outline-amber"
          />
          <div className="mt-1 flex justify-between gap-4 text-sm">
            <span id="err-body" className="text-danger">
              {errors.body}
            </span>
            <span className="tabular text-faint">
              {body.trim().length}/{BODY_MAX}
            </span>
          </div>

          <label className="mt-4 flex cursor-pointer items-center gap-3 text-[15px]">
            <input
              type="checkbox"
              checked={spoilers}
              onChange={(e) => setSpoilers(e.target.checked)}
              className="size-5 accent-amber"
            />
            Contiene spoilers (se ocultará hasta que el lector quiera verla)
          </label>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={buttonClass("primary", "px-6")} disabled={!hydrated}>
            {existing ? "Guardar cambios" : "Publicar reseña"}
          </button>
          <Link href={`/pelicula/${movie.id}`} className={buttonClass("ghost")}>
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
