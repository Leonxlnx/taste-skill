import "@fontsource-variable/big-shoulders-display";
import "@fontsource-variable/figtree";
import "./globals.css";

import type { Metadata, Viewport } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StoreProvider } from "@/lib/store/store";

export const metadata: Metadata = {
  title: { default: "Butaca · Reseñas de cine", template: "%s · Butaca" },
  description: "Reseñas de cine detalladas: sonido, reparto, personajes, técnica y guion, puntuados por separado.",
};

export const viewport: Viewport = {
  themeColor: "#0b0c0f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-dvh">
        <StoreProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-6 md:pb-16">{children}</main>
        </StoreProvider>
      </body>
    </html>
  );
}
