import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { movies } from "@/lib/movies";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const movie = await movies().getById((await params).id);
  return { title: movie ? `Reseñar ${movie.title}` : "Película no encontrada" };
}

export default async function ReviewPage({ params }: Props) {
  const movie = await movies().getById((await params).id);
  if (!movie) notFound();
  return <ReviewForm movie={{ id: movie.id, title: movie.title, year: movie.year, posterUrl: movie.posterUrl }} />;
}
