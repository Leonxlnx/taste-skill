# Butaca

Reseñas de cine detalladas y comunitarias. Cada reseña puntúa por separado, del 1 al 10:

- Sonido y banda sonora
- Actuaciones del reparto
- Desarrollo de personajes
- Calidad técnica (fotografía, efectos, dirección)
- Tema y guion
- Nota global (se propone sola con la media de las categorías) y un texto libre

Stack: **Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4**. Modo oscuro por defecto y diseño adaptado a móvil (navegación inferior) y escritorio.

## Puesta en marcha

Requisitos: Node.js 20.9 o superior (probado con Node 22).

```bash
cd butaca
npm install
npm run dev          # http://localhost:3000
```

Producción:

```bash
npm run build
npm start
```

### Películas reales con TMDB (opcional)

Sin configurar nada, la app usa un catálogo de prueba de 18 películas (`src/lib/movies/catalog.ts`). Para buscar en todo el catálogo de [The Movie Database](https://www.themoviedb.org/settings/api):

```bash
cp .env.example .env.local
# Pon en TMDB_API_KEY la clave v3 o el token de lectura v4
```

La clave solo se usa en el servidor; nunca llega al navegador. Los ids del catálogo de prueba son los de TMDB, así que las reseñas de ejemplo siguen funcionando al activar la API.

## Estructura

```
src/
├── app/                              Rutas (App Router)
│   ├── layout.tsx                    Fuentes, tema, cabecera y StoreProvider
│   ├── page.tsx                      Inicio: feed de la comunidad + mejor valoradas
│   ├── buscar/page.tsx               Búsqueda (?q=), renderizada en el servidor
│   ├── pelicula/[id]/page.tsx        Ficha: datos, guardar, medias y reseñas
│   ├── pelicula/[id]/resenar/page.tsx  Formulario de reseña (crear o editar)
│   ├── perfil/page.tsx               Perfil: mis reseñas y guardadas
│   └── globals.css                   Tokens de color y tipografía (@theme)
├── components/
│   ├── layout/SiteHeader.tsx         Navegación (barra inferior en móvil)
│   ├── movies/                       Poster, MovieCard, SaveButton, SearchBox
│   ├── reviews/                      ReviewForm, ScorePicker, ReviewCard, ScoreBars,
│   │                                 FeedView, MovieCommunity, TopMovies
│   ├── profile/                      ProfileView, ProfileEditor
│   └── ui/                           Button, Avatar
└── lib/
    ├── types.ts                      Movie, Review, User…
    ├── categories.ts                 Las cinco categorías (una sola fuente)
    ├── scoring.ts                    Medias y formato de notas
    ├── format.ts                     Fechas relativas, duración, iniciales
    ├── movies/                       Proveedores: TMDB o catálogo de prueba
    ├── data/seed.ts                  Usuarios y reseñas de ejemplo
    └── store/store.tsx               Estado del usuario (localStorage)
```

## Decisiones

- **Validación del formulario:** las cinco notas de categoría, la nota global y el texto (mínimo 40 caracteres) son obligatorios; los comentarios por categoría son opcionales. Se puede marcar una reseña como *con spoilers* y queda oculta hasta que el lector la abre.
- **Una reseña por película y usuario:** si vuelves a reseñar, editas la tuya.
- **Persistencia:** de momento no hay backend. Reseñas, favoritos y perfil se guardan en el `localStorage` del navegador, con reseñas de ejemplo de cinco usuarios. Todo el acceso pasa por `useStore()`, así que para pasar a una base de datos real (por ejemplo, rutas `app/api` con Postgres/SQLite y autenticación) solo hay que cambiar `src/lib/store/store.tsx`.
- **Carteles:** con TMDB se muestran los reales; sin TMDB se dibuja un cartel tipográfico con un color propio de cada película, en lugar de imágenes inventadas.

## Siguientes pasos posibles

1. Backend y cuentas de usuario reales (NextAuth + base de datos).
2. Seguir a otros usuarios y feed personalizado.
3. Respuestas a reseñas.
