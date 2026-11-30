/** Película tal y como la ve la interfaz, venga de TMDB o del catálogo de prueba. */
export interface Movie {
  id: string;
  title: string;
  originalTitle?: string;
  year: number | null;
  runtime?: number | null;
  director?: string | null;
  genres: string[];
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
}

/** Copia mínima de una película que se guarda junto a reseñas y favoritos. */
export type MovieSnapshot = Pick<Movie, "id" | "title" | "year" | "posterUrl">;

export type CategoryId = "sound" | "acting" | "characters" | "technical" | "story";

export interface CategoryRating {
  score: number; // 1–10
  comment?: string;
}

export interface Review {
  id: string;
  movie: MovieSnapshot;
  authorId: string;
  createdAt: string; // ISO
  ratings: Record<CategoryId, CategoryRating>;
  overall: number; // 1–10
  body: string;
  containsSpoilers: boolean;
  likedBy: string[];
}

export interface User {
  id: string;
  name: string;
  handle: string;
  bio?: string;
}
