import type { Metadata } from "next";
import { Suspense } from "react";
import { MovieCard } from "@/components/movies/MovieCard";
import { SearchBox } from "@/components/movies/SearchBox";
import { movies } from "@/lib/movies";

export const metadata: Metadata = { title: "Buscar películas" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const provider = movies();
  let results: Awaited<ReturnType<typeof provider.search>> = [];
  let failed = false;
  try {
    results = await provider.search(q);
  } catch (err) {
    console.error(err);
    failed = true;
  }

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="font-display text-6xl leading-none font-black">Buscar</h1>
        <p className="mt-2 text-muted">
          {provider.name === "tmdb"
            ? "Resultados de The Movie Database."
            : "Catálogo de prueba. Añade TMDB_API_KEY en .env.local para buscar entre todas las películas."}
        </p>
      </div>

      <Suspense>
        <SearchBox />
      </Suspense>

      <section aria-live="polite" aria-labelledby="results-title">
        <h2 id="results-title" className="mb-5 text-lg font-semibold text-muted">
          {failed
            ? "No se pudo contactar con el servicio de películas. Inténtalo de nuevo."
            : q
              ? results.length === 0
                ? `Nada para «${q}».`
                : `${results.length} ${results.length === 1 ? "resultado" : "resultados"} para «${q}»`
              : "Populares"}
        </h2>
        {results.length > 0 && (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {results.map((m, i) => (
              <li key={m.id}>
                <MovieCard movie={m} priority={i < 5} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
