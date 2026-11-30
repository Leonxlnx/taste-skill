"use client";

import Link from "next/link";
import { useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { aggregate, formatScore } from "@/lib/scoring";
import { useStore } from "@/lib/store/store";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Poster } from "@/components/movies/Poster";
import { FeedSkeleton } from "@/components/reviews/FeedSkeleton";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { ScoreBars } from "@/components/reviews/ScoreBars";
import { ProfileEditor } from "./ProfileEditor";

type Tab = "reviews" | "saved";

export function ProfileView() {
  const { hydrated, user, reviews, saved, toggleSave } = useStore();
  const [tab, setTab] = useState<Tab>("reviews");
  const [editing, setEditing] = useState(false);

  if (!hydrated) return <FeedSkeleton count={2} />;

  const mine = reviews.filter((r) => r.authorId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const agg = aggregate(mine);
  // Lo que más te importa: la categoría en la que tus notas son más altas.
  const strongest = agg ? CATEGORIES.reduce((best, c) => (agg.byCategory[c.id] > agg.byCategory[best.id] ? c : best)) : null;

  return (
    <div className="grid gap-10">
      <section className="grid gap-6 md:grid-cols-[1fr_22rem] md:items-start">
        <div className="flex items-start gap-4 sm:gap-6">
          <Avatar name={user.name} size={72} />
          <div className="min-w-0 flex-1">
            {editing ? (
              <ProfileEditor onDone={() => setEditing(false)} />
            ) : (
              <>
                <h1 className="font-display text-5xl leading-none font-black break-words">{user.name}</h1>
                <p className="mt-1 text-muted">@{user.handle}</p>
                {user.bio && <p className="mt-3 max-w-prose">{user.bio}</p>}
                <Button variant="secondary" className="mt-4 h-9 text-sm" onClick={() => setEditing(true)}>
                  Editar perfil
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="rounded-box bg-surface p-5">
          {agg ? (
            <>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-muted">
                  Tu nota media en <span className="tabular">{agg.count}</span> {agg.count === 1 ? "reseña" : "reseñas"}
                </span>
                <span className="tabular font-display text-6xl leading-none font-black text-amber">{formatScore(agg.overall)}</span>
              </div>
              <ScoreBars scores={agg.byCategory} className="mt-4" />
              {strongest && agg.count > 1 && (
                <p className="mt-4 text-sm text-muted">
                  Tu categoría mejor puntuada: <span className="font-semibold text-ink">{strongest.label.toLowerCase()}</span>.
                </p>
              )}
            </>
          ) : (
            <p className="text-muted">Cuando publiques reseñas verás aquí tus medias por categoría.</p>
          )}
        </div>
      </section>

      <section>
        <div role="tablist" aria-label="Contenido del perfil" className="flex gap-1">
          {(
            [
              ["reviews", `Mis reseñas (${mine.length})`],
              ["saved", `Guardadas (${saved.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              type="button"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className={`h-11 rounded-box px-4 text-[15px] font-semibold ${
                tab === id ? "bg-raised text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-6">
          {tab === "reviews" ? (
            mine.length === 0 ? (
              <Empty text="Aún no has publicado ninguna reseña." />
            ) : (
              <div className="grid gap-4">
                {mine.map((r) => (
                  <ReviewCard key={r.id} review={r} />
                ))}
              </div>
            )
          ) : saved.length === 0 ? (
            <Empty text="Guarda películas desde su ficha para verlas más tarde." />
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {saved.map((m) => (
                <li key={m.id}>
                  <Link href={`/pelicula/${m.id}`} className="group block">
                    <Poster movie={m} sizes="(min-width: 1024px) 200px, 45vw" />
                    <p className="mt-3 text-[15px] font-semibold group-hover:text-amber">{m.title}</p>
                  </Link>
                  <div className="mt-1 flex items-center gap-3 text-sm">
                    {m.year && <span className="tabular text-muted">{m.year}</span>}
                    <button type="button" onClick={() => toggleSave(m)} className="font-semibold text-faint hover:text-danger">
                      Quitar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-box bg-surface p-8">
      <p className="text-lg">{text}</p>
      <ButtonLink href="/buscar" className="mt-4">
        Buscar películas
      </ButtonLink>
    </div>
  );
}
