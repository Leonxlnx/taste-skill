import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { MovieCommunity } from "@/components/reviews/MovieCommunity";
import { Poster, movieHue } from "@/components/movies/Poster";
import { SaveButton } from "@/components/movies/SaveButton";
import { formatRuntime } from "@/lib/format";
import { movies } from "@/lib/movies";
import type { MovieSnapshot } from "@/lib/types";

const getMovie = cache((id: string) => movies().getById(id));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const movie = await getMovie((await params).id);
  return { title: movie ? movie.title : "Película no encontrada", description: movie?.overview };
}

export default async function MoviePage({ params }: Props) {
  const movie = await getMovie((await params).id);
  if (!movie) notFound();

  const snapshot: MovieSnapshot = { id: movie.id, title: movie.title, year: movie.year, posterUrl: movie.posterUrl };
  const facts = [movie.year, formatRuntime(movie.runtime), movie.genres.join(", ")].filter(Boolean);
  const hue = movieHue(movie.id);

  return (
    <div className="grid gap-14">
      <section className="relative overflow-hidden rounded-box p-5 sm:p-8 lg:p-10">
        {/* Fondo: el fotograma de TMDB, o un campo de color de la película. */}
        {movie.backdropUrl ? (
          <>
            <Image src={movie.backdropUrl} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
            <div className="absolute inset-0 bg-ground/60" />
          </>
        ) : (
          <div className="absolute inset-0" style={{ backgroundColor: `oklch(0.2 0.04 ${hue})` }} />
        )}

        <div className="relative grid gap-8 sm:grid-cols-[14rem_1fr] md:grid-cols-[18rem_1fr]">
          <Poster movie={snapshot} size="lg" priority sizes="(min-width: 768px) 288px, (min-width: 640px) 224px, 60vw" className="w-3/5 sm:w-full" />
          <div className="self-end">
            <h1 className="font-display text-[clamp(3rem,8vw,6rem)] leading-[0.88] font-black text-balance">{movie.title}</h1>
            {movie.originalTitle && <p className="mt-2 text-muted">{movie.originalTitle}</p>}
            <p className="tabular mt-4 text-ink/80">{facts.join(" · ")}</p>
            {movie.director && (
              <p className="mt-1 text-ink/80">
                Dirección: <span className="font-semibold text-ink">{movie.director}</span>
              </p>
            )}
            {movie.overview && <p className="mt-5 max-w-prose text-lg leading-relaxed">{movie.overview}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <SaveButton movie={snapshot} />
            </div>
          </div>
        </div>
      </section>

      <MovieCommunity movie={snapshot} />
    </div>
  );
}
