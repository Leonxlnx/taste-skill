import { initials } from "@/lib/format";

/** Iniciales sobre un tono derivado del nombre. No hay fotos de perfil inventadas. */
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-ink"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        backgroundColor: name ? `oklch(0.36 0.06 ${h})` : "var(--color-raised)",
      }}
    >
      {initials(name)}
    </span>
  );
}
