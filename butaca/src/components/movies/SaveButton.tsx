"use client";

import { useStore } from "@/lib/store/store";
import type { MovieSnapshot } from "@/lib/types";
import { buttonClass } from "@/components/ui/Button";

export function SaveButton({ movie }: { movie: MovieSnapshot }) {
  const { isSaved, toggleSave, hydrated } = useStore();
  const saved = hydrated && isSaved(movie.id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      disabled={!hydrated}
      onClick={() => toggleSave(movie)}
      className={buttonClass("secondary", saved ? "text-amber" : "")}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M3.5 1.5h9v13L8 11l-4.5 3.5z"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      {saved ? "Guardada" : "Guardar"}
    </button>
  );
}
