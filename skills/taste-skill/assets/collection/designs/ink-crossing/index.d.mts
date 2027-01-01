export interface Poster {
  image: string
  alt: string
}

export interface Options {
  /** Each entry is one line. The first group aligns left and the other right. */
  left: string[]
  right: string[]
  font: string
  weight: number
  /** Letter spacing and line pitch in em. */
  tracking: number
  leading: number
  margin: number
  /** Share of the width reserved between the two title blocks. */
  gap: number
  /** Share of the stage height occupied by the title. */
  titleHeight: number
  background: string
  ink: string
  /** Source color for difference blending. White gives an exact inverse. */
  negative: string
  /** Long edge of an approaching poster in em. */
  posterScale: number
  /** Amplitude of movement perpendicular to each stream. */
  scatter: number
  /** Maximum rotation in degrees. */
  rotation: number
  /** Amount of motion smear between 0 and 1. */
  trail: number
  /** Duration of one outward pass. */
  seconds: number
  /** Starting position in the cycle from 0 to 1. */
  phase: number
  autoplay: boolean
  action: string
  photos: Poster[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
