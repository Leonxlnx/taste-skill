import { CATALOG } from "./catalog";
import type { MovieProvider } from "./provider";

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export const catalogProvider: MovieProvider = {
  name: "catalog",

  async search(query) {
    const q = normalize(query.trim());
    if (!q) return CATALOG;
    return CATALOG.filter((m) =>
      [m.title, m.originalTitle, m.director, String(m.year), ...m.genres]
        .filter(Boolean)
        .some((field) => normalize(field!).includes(q)),
    );
  },

  async popular() {
    return CATALOG;
  },

  async getById(id) {
    return CATALOG.find((m) => m.id === id) ?? null;
  },
};
