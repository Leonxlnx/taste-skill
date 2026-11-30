import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="py-16">
      <h1 className="font-display text-6xl font-black">Esta sala está vacía</h1>
      <p className="mt-3 text-muted">No encontramos la página o la película que buscabas.</p>
      <ButtonLink href="/buscar" className="mt-6">
        Buscar películas
      </ButtonLink>
    </div>
  );
}
