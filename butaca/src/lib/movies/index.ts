import "server-only";
import { catalogProvider } from "./catalog-provider";
import type { MovieProvider } from "./provider";
import { createTmdbProvider } from "./tmdb-provider";

let cached: MovieProvider | null = null;

/** TMDB si hay TMDB_API_KEY en el entorno; si no, el catálogo de prueba. */
export function movies(): MovieProvider {
  if (cached) return cached;
  const key = process.env.TMDB_API_KEY?.trim();
  cached = key ? createTmdbProvider(key) : catalogProvider;
  return cached;
}

export type { MovieProvider };
