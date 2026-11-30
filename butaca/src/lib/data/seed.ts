import { CATALOG } from "../movies/catalog";
import type { CategoryId, CategoryRating, MovieSnapshot, Review, User } from "../types";

export const CURRENT_USER_ID = "me";

export const DEFAULT_CURRENT_USER: User = {
  id: CURRENT_USER_ID,
  name: "Tu nombre",
  handle: "tu_usuario",
  bio: "",
};

export const COMMUNITY: User[] = [
  { id: "lucia", name: "Lucía Ferrer", handle: "luciaferrer", bio: "Sala 3, fila 7. Siempre." },
  { id: "mateo", name: "Mateo Ruiz", handle: "mateoruiz", bio: "Montador de vídeo. Me fijo en los cortes." },
  { id: "ines", name: "Inés Calvo", handle: "inescalvo", bio: "Animación, terror y lo que echen en la filmoteca." },
  { id: "dani", name: "Dani Ortega", handle: "daniortega", bio: "Escucho las películas tanto como las veo." },
  { id: "carmen", name: "Carmen Vidal", handle: "carmenvidal", bio: "Guionista en sus ratos libres." },
];

function snap(id: string): MovieSnapshot {
  const m = CATALOG.find((x) => x.id === id);
  if (!m) throw new Error(`Película ${id} no está en el catálogo`);
  return { id: m.id, title: m.title, year: m.year, posterUrl: m.posterUrl };
}

type R = [score: number, comment?: string];
function ratings(sound: R, acting: R, characters: R, technical: R, story: R): Record<CategoryId, CategoryRating> {
  const r = (x: R): CategoryRating => (x[1] ? { score: x[0], comment: x[1] } : { score: x[0] });
  return { sound: r(sound), acting: r(acting), characters: r(characters), technical: r(technical), story: r(story) };
}

interface SeedReview extends Omit<Review, "createdAt"> {
  hoursAgo: number;
}

const SEED: SeedReview[] = [
  {
    id: "seed-1",
    movie: snap("496243"),
    authorId: "mateo",
    hoursAgo: 2,
    ratings: ratings(
      [8, "La música de Jung Jae-il sube justo cuando el plan parece perfecto, y ahí empiezas a temer."],
      [9],
      [9, "Nadie es del todo villano. Eso es lo que más duele."],
      [10, "La casa es un personaje: las escaleras dicen quién está arriba y quién abajo."],
      [10],
    ),
    overall: 10,
    body: "La vi por tercera vez y sigo encontrando cosas en el encuadre. La primera hora es una comedia de golpes perfectamente medida; la segunda te quita la risa sin cambiar de tono. Pocas películas usan la arquitectura así.",
    containsSpoilers: false,
    likedBy: ["lucia", "carmen", "dani"],
  },
  {
    id: "seed-2",
    movie: snap("666277"),
    authorId: "carmen",
    hoursAgo: 7,
    ratings: ratings(
      [7],
      [10, "Greta Lee dice más con una pausa que muchos con un monólogo."],
      [9],
      [8, "Planos largos que dejan respirar. La escena del bar es pura puesta en escena."],
      [9, "El concepto del in-yun da forma a todo el guion sin subrayarlo."],
    ),
    overall: 9,
    body: "Una película sobre las vidas que no vivimos que no cae nunca en la nostalgia fácil. El final en la calle, esperando el taxi, es de los más honestos que he visto en años.",
    containsSpoilers: false,
    likedBy: ["lucia", "ines"],
  },
  {
    id: "seed-3",
    movie: snap("76341"),
    authorId: "dani",
    hoursAgo: 20,
    ratings: ratings(
      [10, "Los tambores y el guitarrista del Doof Warrior son la banda sonora dentro de la película. Genial."],
      [8],
      [7, "Furiosa tiene un arco completo casi sin diálogo; Max es más un testigo."],
      [10, "Montaje centrado en el encuadre: el ojo nunca se pierde aunque todo explote."],
      [7],
    ),
    overall: 9,
    body: "Dos horas de persecución y en ningún momento te pierdes. Si alguien dice que el cine de acción no puede ser arte, que la vea en una sala con buen sonido.",
    containsSpoilers: false,
    likedBy: ["mateo"],
  },
  {
    id: "seed-4",
    movie: snap("129"),
    authorId: "ines",
    hoursAgo: 30,
    ratings: ratings(
      [10, "El tema de Joe Hisaishi en el tren sobre el agua. No hace falta decir más."],
      [8, "Vista en versión original; el doblaje castellano también está bien cuidado."],
      [9],
      [10],
      [8, "Algunas tramas se cierran deprisa, pero es un sueño y funciona como tal."],
    ),
    overall: 10,
    body: "La vuelvo a ver cada pocos años y siempre me quedo con algo distinto. Esta vez, cómo Chihiro aprende a trabajar antes de aprender a ser valiente.",
    containsSpoilers: false,
    likedBy: ["lucia", "mateo", "dani", "carmen"],
  },
  {
    id: "seed-5",
    movie: snap("872585"),
    authorId: "lucia",
    hoursAgo: 52,
    ratings: ratings(
      [9, "Ludwig Göransson no deja respirar, y esa es la idea."],
      [9, "Cillian Murphy y un Robert Downey Jr. que no parecía posible."],
      [7],
      [9],
      [6, "La última hora en las audiencias se hace larga y repite ideas."],
    ),
    overall: 8,
    body: "Impresionante en lo técnico y en las interpretaciones. Me sobra metraje en el tramo final: entiendo por qué está, pero pierde tensión justo después del momento más fuerte.",
    containsSpoilers: false,
    likedBy: ["dani"],
  },
  {
    id: "seed-6",
    movie: snap("419430"),
    authorId: "ines",
    hoursAgo: 75,
    ratings: ratings(
      [8, "La cucharilla contra la taza. Con un sonido basta."],
      [9],
      [8],
      [8],
      [10, "Cada detalle de la primera mitad se paga en la segunda."],
    ),
    overall: 9,
    body: "Un guion de relojería: la segunda vez ves que todas las pistas estaban delante de ti. Terror que incomoda por lo que dice, no por los sustos.",
    containsSpoilers: false,
    likedBy: ["carmen", "mateo"],
  },
  {
    id: "seed-7",
    movie: snap("1417"),
    authorId: "carmen",
    hoursAgo: 120,
    ratings: ratings(
      [9, "La nana de Javier Navarrete, tarareada, es lo último que se oye y lo primero que recuerdas."],
      [9, "Sergi López da miedo de verdad."],
      [9],
      [9],
      [9],
    ),
    overall: 9,
    body: "Cuento de hadas y posguerra se miran de frente, y lo real resulta mucho más cruel que lo fantástico. Equilibrada en todo.",
    containsSpoilers: false,
    likedBy: ["ines"],
  },
  {
    id: "seed-8",
    movie: snap("155"),
    authorId: "mateo",
    hoursAgo: 170,
    ratings: ratings([9], [10, "Heath Ledger, evidentemente."], [8], [9], [8]),
    overall: 9,
    body: "Sigue siendo la referencia del género. La escena del interrogatorio sostiene la película entera y el montaje paralelo del final es una lección.",
    containsSpoilers: false,
    likedBy: [],
  },
  {
    id: "seed-9",
    movie: snap("545611"),
    authorId: "dani",
    hoursAgo: 240,
    ratings: ratings(
      [8],
      [10, "Michelle Yeoh en una docena de registros distintos, todos creíbles."],
      [9],
      [8, "Hecha con poco presupuesto y se nota para bien: ingenio en cada transición."],
      [7, "A ratos se pasa de vueltas, pero la escena de las piedras lo compensa todo."],
    ),
    overall: 8,
    body: "Caótica y agotadora a propósito, y aun así termina siendo una película pequeña sobre una madre y una hija. Me emocionó cuando menos lo esperaba.",
    containsSpoilers: false,
    likedBy: ["lucia"],
  },
  {
    id: "seed-10",
    movie: snap("438631"),
    authorId: "lucia",
    hoursAgo: 300,
    ratings: ratings(
      [10, "Hans Zimmer hace que el desierto suene. Hay que verla en sala."],
      [7],
      [6, "Paul y Jessica están bien, el resto apenas tiene tiempo."],
      [10],
      [6, "Es media historia y se nota: termina cuando empieza a ponerse interesante."],
    ),
    overall: 7,
    body: "Visualmente es de lo mejor que he visto en una sala. Narrativamente se queda en un primer acto muy largo; habrá que juzgarla junto a la segunda parte.",
    containsSpoilers: false,
    likedBy: ["dani", "mateo"],
  },
];

/** Convierte las horas relativas en fechas a partir del momento de la primera visita. */
export function buildSeedReviews(now = Date.now()): Review[] {
  return SEED.map(({ hoursAgo, ...r }) => ({
    ...r,
    createdAt: new Date(now - hoursAgo * 3_600_000).toISOString(),
  }));
}
