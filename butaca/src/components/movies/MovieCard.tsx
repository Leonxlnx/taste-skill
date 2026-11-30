import Link from "next/link";
import type { Movie } from "@/lib/types";
import { Poster } from "./Poster";

export function MovieCard({ movie, priority }: { movie: Movie; priority?: boolean }) {
  return (
    <Link href={`/pelicula/${movie.id}`} className="group block">
      <Poster movie={movie} sizes="(min-width: 1024px) 200px, (min-width: 640px) 30vw, 45vw" priority={priority} />
      <div className="mt-3">
        <h3 className="text-[15px] leading-snug font-semibold text-ink group-hover:text-amber">{movie.title}</h3>
        <p className="mt-0.5 text-sm text-muted">
          {[movie.year, movie.genres.slice(0, 2).join(", ")].filter(Boolean).join(" · ")}
        </p>
      </div>
    </Link>
  );
}
