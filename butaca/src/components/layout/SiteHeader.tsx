"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store/store";
import { Avatar } from "@/components/ui/Avatar";

const NAV = [
  { href: "/", label: "Comunidad", match: (p: string) => p === "/" },
  { href: "/buscar", label: "Buscar", match: (p: string) => p.startsWith("/buscar") || p.startsWith("/pelicula") },
  { href: "/perfil", label: "Mi perfil", match: (p: string) => p.startsWith("/perfil") },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, hydrated } = useStore();

  return (
    <>
      <header className="sticky top-0 z-30 bg-ground/95">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
          <Link href="/" className="font-display text-3xl font-extrabold tracking-tight text-ink">
            Butaca
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-box px-3 py-2 text-[15px] font-medium transition-colors ${
                    active ? "bg-raised text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link href="/perfil" className="flex items-center gap-2 md:hidden" aria-label="Mi perfil">
            <Avatar name={hydrated ? user.name : ""} size={32} />
          </Link>
        </div>
      </header>

      {/* En el móvil la navegación va abajo, al alcance del pulgar. */}
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex h-14 items-center justify-center text-[15px] font-semibold ${
                active ? "text-amber" : "text-muted"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
