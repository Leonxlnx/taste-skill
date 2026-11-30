import type { Movie } from "../types";

/** Lo único que la app necesita de una fuente de películas. */
export interface MovieProvider {
  readonly name: "tmdb" | "catalog";
  search(query: string): Promise<Movie[]>;
  popular(): Promise<Movie[]>;
  getById(id: string): Promise<Movie | null>;
}
