import { CATEGORY_IDS } from "./categories";
import type { CategoryId, Review } from "./types";

export function round1(n: number) {
  return Math.round(n * 10) / 10;
}

/** Media de las cinco categorías de una reseña; sirve de sugerencia para la nota global. */
export function categoryAverage(ratings: Partial<Record<CategoryId, { score: number }>>): number | null {
  const scores = CATEGORY_IDS.map((id) => ratings[id]?.score).filter((s): s is number => typeof s === "number");
  if (scores.length === 0) return null;
  return round1(scores.reduce((a, b) => a + b, 0) / scores.length);
}

export interface Aggregate {
  count: number;
  overall: number;
  byCategory: Record<CategoryId, number>;
}

/** Medias de la comunidad para un conjunto de reseñas (normalmente, de una película). */
export function aggregate(reviews: Review[]): Aggregate | null {
  if (reviews.length === 0) return null;
  const byCategory = Object.fromEntries(
    CATEGORY_IDS.map((id) => [id, round1(reviews.reduce((s, r) => s + r.ratings[id].score, 0) / reviews.length)]),
  ) as Record<CategoryId, number>;
  return {
    count: reviews.length,
    overall: round1(reviews.reduce((s, r) => s + r.overall, 0) / reviews.length),
    byCategory,
  };
}

export function formatScore(n: number) {
  return Number.isInteger(n) ? `${n}` : n.toFixed(1).replace(".", ",");
}
