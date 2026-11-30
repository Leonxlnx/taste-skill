import type { CategoryId } from "./types";

export interface Category {
  id: CategoryId;
  label: string;
  short: string;
  prompt: string;
}

/** Las cinco categorías del formulario, en el orden en que se muestran siempre. */
export const CATEGORIES: readonly Category[] = [
  {
    id: "sound",
    label: "Sonido y banda sonora",
    short: "Sonido",
    prompt: "Música, mezcla, silencios, diseño sonoro.",
  },
  {
    id: "acting",
    label: "Actuaciones del reparto",
    short: "Reparto",
    prompt: "Protagonistas y secundarios: ¿te lo creíste?",
  },
  {
    id: "characters",
    label: "Desarrollo de personajes",
    short: "Personajes",
    prompt: "Arcos, motivaciones, cambios que se ganan.",
  },
  {
    id: "technical",
    label: "Calidad técnica",
    short: "Técnica",
    prompt: "Fotografía, montaje, efectos y dirección.",
  },
  {
    id: "story",
    label: "Tema y guion",
    short: "Guion",
    prompt: "La historia, lo que quiere decir y cómo lo dice.",
  },
] as const;

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as CategoryId[];

export const SCORE_MIN = 1;
export const SCORE_MAX = 10;
export const BODY_MIN_LENGTH = 40;
