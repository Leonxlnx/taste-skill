import "server-only";
import type { Movie } from "../types";
import type { MovieProvider } from "./provider";

const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p";
const LANG = "es-ES";

interface TmdbMovie {
  id: number;
  title: string;
  original_title?: string;
  release_date?: string;
  runtime?: number | null;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  credits?: { crew?: { job: string; name: string }[] };
}

/** Admite la clave v3 (32 caracteres, va en la URL) o el token v4 (va en la cabecera). */
function request(path: string, params: Record<string, string>, apiKey: string, revalidate: number) {
  const url = new URL(API + path);
  url.searchParams.set("language", LANG);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const headers: HeadersInit = { accept: "application/json" };
  if (apiKey.length > 40) headers.authorization = `Bearer ${apiKey}`;
  else url.searchParams.set("api_key", apiKey);
  return fetch(url, { headers, next: { revalidate } });
}

export function createTmdbProvider(apiKey: string): MovieProvider {
  let genreMap: Promise<Map<number, string>> | null = null;

  async function get<T>(path: string, params: Record<string, string> = {}, revalidate = 3600): Promise<T | null> {
    const res = await request(path, params, apiKey, revalidate);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`TMDB ${res.status} en ${path}`);
    return (await res.json()) as T;
  }

  function genres() {
    genreMap ??= get<{ genres: { id: number; name: string }[] }>("/genre/movie/list", {}, 86400).then(
      (r) => new Map((r?.genres ?? []).map((g) => [g.id, g.name])),
    );
    return genreMap;
  }

  async function toMovie(m: TmdbMovie): Promise<Movie> {
    const map = m.genres ? null : await genres();
    return {
      id: String(m.id),
      title: m.title,
      originalTitle: m.original_title && m.original_title !== m.title ? m.original_title : undefined,
      year: m.release_date ? Number(m.release_date.slice(0, 4)) : null,
      runtime: m.runtime ?? null,
      director: m.credits?.crew?.filter((c) => c.job === "Director").map((c) => c.name).join(", ") || null,
      genres: m.genres?.map((g) => g.name) ?? (m.genre_ids ?? []).map((id) => map!.get(id)).filter((g): g is string => !!g),
      overview: m.overview ?? "",
      posterUrl: m.poster_path ? `${IMG}/w500${m.poster_path}` : null,
      backdropUrl: m.backdrop_path ? `${IMG}/w1280${m.backdrop_path}` : null,
    };
  }

  async function list(path: string, params: Record<string, string>, revalidate: number) {
    const data = await get<{ results: TmdbMovie[] }>(path, params, revalidate);
    return Promise.all((data?.results ?? []).slice(0, 20).map(toMovie));
  }

  return {
    name: "tmdb",
    search: (query) =>
      query.trim() ? list("/search/movie", { query: query.trim(), include_adult: "false" }, 600) : list("/movie/popular", {}, 3600),
    popular: () => list("/movie/popular", {}, 3600),
    async getById(id) {
      if (!/^\d+$/.test(id)) return null;
      const m = await get<TmdbMovie>(`/movie/${id}`, { append_to_response: "credits" });
      return m ? toMovie(m) : null;
    },
  };
}
