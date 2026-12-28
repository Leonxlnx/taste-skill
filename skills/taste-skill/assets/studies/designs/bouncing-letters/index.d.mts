export interface Options {
  /** One movable piece per nonspace character, up to 36. */
  letters: string
  /** Acceleration in container heights per second squared. */
  gravity: number
  /** Fraction of normal impact velocity recovered after contact, between 0 and 0.9. */
  bounce: number
  palettes: { paper: string; ink: string }[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
