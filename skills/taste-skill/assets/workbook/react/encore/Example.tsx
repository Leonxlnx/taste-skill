"use client";

import { useState } from "react";
import { Encore, type EncorePhoto } from "./Encore";

const photographs = [
  {
    id: "choir",
    cue: "Rehearsal",
    shortCue: "Choir",
    title: "BYU Concert Choir",
    place: "Provo",
    date: "February 2008",
    venue: "de Jong Concert Hall",
    note: "Before the doors open, watch the conductor. One raised hand draws every face in the hall to the same point.",
    src: "./choir-rehearsal.jpg",
    alt: "The Brigham Young University Concert Choir watches a conductor at a black grand piano.",
    focus: "50% 46%",
    author: "Nathan Brough",
    source: "https://commons.wikimedia.org/wiki/File:BYU_Concert_Choir_with_Poppies.jpg",
    license: "CC BY-SA 3.0",
    resized: true,
  },
  {
    id: "opening",
    cue: "First notes",
    shortCue: "Opener",
    title: "Nils Frahm",
    place: "Bruges",
    date: "July 2014",
    venue: "Gruuthuse Museum courtyard",
    note: "Leave the building in the picture. The light on the brickwork tells you what makes this stage different from any other.",
    src: "./courtyard-keyboards.jpg",
    alt: "A musician bends over keyboards between two amber lamps in a brick courtyard.",
    focus: "55% 48%",
    author: "Archorta",
    source: "https://commons.wikimedia.org/wiki/File:Nils_Frahm,_concert_%C3%A0_Bruges_du_31_juillet_2014.jpg",
    license: "CC BY-SA 4.0",
  },
  {
    id: "crowd",
    cue: "In the crowd",
    shortCue: "Crowd",
    title: "Ólafur Arnalds",
    place: "Madrid",
    date: "July 2018",
    venue: "Parque Lineal del Manzanares",
    note: "Step back into the crowd. When the light catches the tops of people’s heads, you can see how far the music reaches.",
    src: "./open-air-ensemble.jpg",
    alt: "Beyond a standing audience, a pianist, string players and a drummer play under blue lights in the trees.",
    focus: "40% 56%",
    author: "Ayuntamiento de Madrid",
    source: "https://commons.wikimedia.org/wiki/File:El_island%C3%A9s_%C3%93lafur_Arnalds_hipnotiza_a_Usera_con_su_propuesta_sonora_01.jpg",
    credit: { title: "Diario de Madrid", url: "https://diario.madrid.es/blog/notas-de-prensa/el-islandes-olafur-arnalds-hipnotiza-a-usera-con-su-propuesta-sonora/" },
    license: "CC BY 4.0",
  },
  {
    id: "solo",
    cue: "Piano solo",
    shortCue: "Solo",
    title: "Jon Hopkins",
    place: "Oslo",
    date: "September 2022",
    venue: "Sentrum Scene",
    note: "Wait for the smoke to pass behind the piano. For a moment there’s a fine line of light between the player’s hands and the keys.",
    src: "./piano-silhouette.jpg",
    alt: "A pianist in profile is silhouetted against a cloud of brightly lit stage smoke.",
    focus: "71% 21%",
    author: "Stian Schløsser Møller",
    source: "https://commons.wikimedia.org/wiki/File:Hopkins_Sentrum_Scene_2022_210342.jpg",
    credit: { title: "© stiansmollerfoto.no", url: "https://stiansmollerfoto.no/" },
    license: "CC BY-SA 4.0",
  },
  {
    id: "band",
    cue: "Full band",
    shortCue: "Band",
    title: "Hess Is More",
    place: "Copenhagen",
    date: "October 2014",
    venue: "Sound of Copenhagen",
    note: "Follow the saxophone player’s gaze. A band facing inwards gives the audience a glimpse of how the musicians cue each other.",
    src: "./hess-is-more.jpg",
    alt: "Red and blue beams cross above musicians gathered around the drums.",
    focus: "58% 84%",
    author: "Per Lange",
    source: "https://commons.wikimedia.org/wiki/File:Hess_Is_More,_Live_at_Sound_Of_Copenhagen,_2014.jpg",
    license: "CC BY-SA 4.0",
  },
  {
    id: "home",
    cue: "Walk home",
    shortCue: "Home",
    title: "Christianshavn",
    place: "Copenhagen",
    date: "January 2015",
    venue: "Christianshavn courtyard",
    note: "Leave room for one more photograph outside. A lamp reflected on wet stones echoes the stage lights long after the show.",
    src: "./christianshavn-lamplight.jpg",
    alt: "A single wall light casts a pool of amber light across wet cobblestones in a dark courtyard.",
    focus: "22% 54%",
    author: "Jens Cederskjold",
    source: "https://commons.wikimedia.org/wiki/File:Courtyard_environment_-_Christianshavn_-_panoramio.jpg",
    license: "CC BY 3.0",
    resized: true,
  },
] as const satisfies readonly EncorePhoto[];

export default function Example() {
  const [selection, setSelection] = useState<readonly string[]>([]);
  return (
    <main className="ecr-example">
      <Encore
        photos={photographs}
        initialPhoto="crowd"
        selection={selection}
        onSelectionChange={setSelection}
      />
    </main>
  );
}
