export interface Options {
  /** Local photograph reflected along its lower edge. */
  image?: string
  title?: string
  second?: string
  ink?: string
  water?: string
  shade?: string
  /** Horizon as a fraction of height, from 0.52 to 0.78. */
  waterline?: number
  /** Strength of reflection distortion. */
  breeze?: number
  /** Water movement multiplier. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
