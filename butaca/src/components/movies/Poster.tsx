import Image from "next/image";
import type { MovieSnapshot } from "@/lib/types";

/** Tono estable por película, para que su cartel tipográfico sea siempre el mismo. */
export function movieHue(id: string) {
  let h = 7;
  for (const ch of id) h = (h * 37 + ch.charCodeAt(0)) % 360;
  return h;
}

interface PosterProps {
  movie: MovieSnapshot;
  /** "sm" para miniaturas (solo la inicial), "md"/"lg" muestran el título. */
  size?: "sm" | "md" | "lg";
  sizes?: string;
  priority?: boolean;
  className?: string;
}

export function Poster({ movie, size = "md", sizes = "200px", priority, className = "" }: PosterProps) {
  const frame = `relative aspect-[2/3] overflow-hidden rounded-box bg-raised ${className}`;

  if (movie.posterUrl) {
    return (
      <div className={frame}>
        <Image src={movie.posterUrl} alt={`Cartel de ${movie.title}`} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }

  // Sin cartel real: una pieza tipográfica en lugar de un hueco gris.
  const hue = movieHue(movie.id);
  return (
    <div
      className={`${frame} @container flex flex-col justify-between p-[8%]`}
      style={{ backgroundColor: `oklch(0.3 0.07 ${hue})`, color: `oklch(0.93 0.04 ${hue})` }}
      role="img"
      aria-label={`Cartel de ${movie.title}`}
    >
      {size === "sm" ? (
        <span className="font-display text-3xl leading-none font-black">{movie.title.charAt(0)}</span>
      ) : (
        <>
          <span
            className={`font-display leading-[0.92] font-black text-balance break-words uppercase ${
              size === "lg" ? "text-[16cqw]" : "text-[14cqw]"
            }`}
          >
            {movie.title}
          </span>
          {movie.year && <span className="tabular text-[max(0.7rem,7cqw)] font-semibold opacity-80">{movie.year}</span>}
        </>
      )}
    </div>
  );
}
