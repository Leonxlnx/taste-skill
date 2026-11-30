"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { buildSeedReviews, COMMUNITY, CURRENT_USER_ID, DEFAULT_CURRENT_USER } from "../data/seed";
import type { MovieSnapshot, Review, User } from "../types";

/**
 * Estado de la app guardado en el navegador. Es la única pieza que habría que
 * cambiar para usar un backend real: los componentes solo ven `useStore()`.
 */
interface State {
  hydrated: boolean;
  user: User;
  reviews: Review[];
  saved: MovieSnapshot[];
}

type Action =
  | { type: "hydrate"; state: Omit<State, "hydrated"> }
  | { type: "upsertReview"; review: Review }
  | { type: "deleteReview"; id: string }
  | { type: "toggleLike"; id: string }
  | { type: "toggleSave"; movie: MovieSnapshot }
  | { type: "updateUser"; patch: Partial<Omit<User, "id">> }
  | { type: "reset" };

const STORAGE_KEY = "butaca:v1";

function freshState(): Omit<State, "hydrated"> {
  return { user: DEFAULT_CURRENT_USER, reviews: buildSeedReviews(), saved: [] };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return { ...action.state, hydrated: true };
    case "upsertReview": {
      const others = state.reviews.filter((r) => r.id !== action.review.id);
      return { ...state, reviews: [action.review, ...others] };
    }
    case "deleteReview":
      return { ...state, reviews: state.reviews.filter((r) => r.id !== action.id) };
    case "toggleLike":
      return {
        ...state,
        reviews: state.reviews.map((r) =>
          r.id !== action.id
            ? r
            : {
                ...r,
                likedBy: r.likedBy.includes(state.user.id)
                  ? r.likedBy.filter((u) => u !== state.user.id)
                  : [...r.likedBy, state.user.id],
              },
        ),
      };
    case "toggleSave": {
      const isSaved = state.saved.some((m) => m.id === action.movie.id);
      return {
        ...state,
        saved: isSaved ? state.saved.filter((m) => m.id !== action.movie.id) : [action.movie, ...state.saved],
      };
    }
    case "updateUser":
      return { ...state, user: { ...state.user, ...action.patch } };
    case "reset":
      return { ...freshState(), hydrated: true };
  }
}

function load(): Omit<State, "hydrated"> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Omit<State, "hydrated">;
      if (parsed && Array.isArray(parsed.reviews) && Array.isArray(parsed.saved) && parsed.user) return parsed;
    }
  } catch {
    // Almacenamiento bloqueado o corrupto: empezamos de cero sin romper la página.
  }
  return freshState();
}

interface StoreValue extends State {
  getUser(id: string): User | undefined;
  myReviewFor(movieId: string): Review | undefined;
  isSaved(movieId: string): boolean;
  upsertReview(review: Review): void;
  deleteReview(id: string): void;
  toggleLike(id: string): void;
  toggleSave(movie: MovieSnapshot): void;
  updateUser(patch: Partial<Omit<User, "id">>): void;
  reset(): void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    hydrated: false,
    user: DEFAULT_CURRENT_USER,
    reviews: [],
    saved: [],
  });

  useEffect(() => {
    dispatch({ type: "hydrate", state: load() });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const { hydrated: _ignored, ...persisted } = state;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Sin almacenamiento la app sigue funcionando durante la sesión.
    }
  }, [state]);

  const getUser = useCallback(
    (id: string) => (id === CURRENT_USER_ID ? state.user : COMMUNITY.find((u) => u.id === id)),
    [state.user],
  );

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      getUser,
      myReviewFor: (movieId) => state.reviews.find((r) => r.authorId === state.user.id && r.movie.id === movieId),
      isSaved: (movieId) => state.saved.some((m) => m.id === movieId),
      upsertReview: (review) => dispatch({ type: "upsertReview", review }),
      deleteReview: (id) => dispatch({ type: "deleteReview", id }),
      toggleLike: (id) => dispatch({ type: "toggleLike", id }),
      toggleSave: (movie) => dispatch({ type: "toggleSave", movie }),
      updateUser: (patch) => dispatch({ type: "updateUser", patch }),
      reset: () => dispatch({ type: "reset" }),
    }),
    [state, getUser],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore debe usarse dentro de <StoreProvider>");
  return ctx;
}
