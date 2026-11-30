"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

/** Campo de búsqueda que escribe en la URL (?q=), así los resultados se pueden compartir. */
export function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const initial = params.get("q") ?? "";
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => {
      const q = value.trim();
      startTransition(() => router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false }));
    }, 300);
    return () => clearTimeout(t);
  }, [value, pathname, router]);

  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
      <label htmlFor="q" className="sr-only">
        Buscar películas
      </label>
      <input
        id="q"
        type="search"
        autoComplete="off"
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Título, director, año o género"
        className="h-14 w-full rounded-box bg-surface px-4 pr-28 text-lg text-ink placeholder:text-faint focus:outline-2 focus:outline-amber"
      />
      <span aria-live="polite" className="absolute top-1/2 right-4 -translate-y-1/2 text-sm text-faint">
        {pending ? "Buscando…" : ""}
      </span>
    </form>
  );
}
