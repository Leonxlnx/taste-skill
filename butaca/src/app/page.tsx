import { FeedView } from "@/components/reviews/FeedView";
import { TopMovies } from "@/components/reviews/TopMovies";
import { ButtonLink } from "@/components/ui/Button";
import { CATEGORIES } from "@/lib/categories";

export default function HomePage() {
  return (
    <>
      <section className="pt-6 pb-12 sm:pt-12">
        <h1 className="font-display text-[clamp(3.5rem,11vw,8.5rem)] leading-[0.9] font-black tracking-tight">
          Cada película,
          <br />
          <span className="text-amber">por partes.</span>
        </h1>
        <p className="mt-8 max-w-xl text-lg text-muted">
          En Butaca una reseña no cabe en cinco estrellas. Se puntúan por separado{" "}
          {CATEGORIES.map((c, i) => (
            <span key={c.id}>
              <span className="text-ink">{c.label.toLowerCase()}</span>
              {i < CATEGORIES.length - 2 ? ", " : i === CATEGORIES.length - 2 ? " y " : "."}
            </span>
          ))}
        </p>
        <ButtonLink href="/buscar" className="mt-8">
          Reseñar una película
        </ButtonLink>
      </section>

      <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <FeedView />
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <TopMovies />
        </aside>
      </div>
    </>
  );
}
