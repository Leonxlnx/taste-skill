'use client'

import { Breakpoint, type ArchivePrint } from './Breakpoint'

const posters: readonly ArchivePrint[] = [
  { title: 'Palais de Glace', src: './ice-skating-rink.jpg' },
  { title: 'Musée Grévin', src: './musee-grevin.jpg' },
  { title: 'Saxoléine', src: './saxoleine.jpg' },
  { title: 'Viviane', src: './viviane.jpg' },
  { title: 'Pastilles Poncelet', src: './pastilles-poncelet.jpg' },
]

export default function Example() {
  return <Breakpoint artist="Jules Chéret" collection="Paris Poster Archive" prints={posters} />
}
