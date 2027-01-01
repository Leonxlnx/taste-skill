export interface Options {
  paper: string
  colors: string[]
  opacity: number
  density: number
  scale: number
  seed: number
  /** Centered rectangle kept free of pixels. Values are fractions from 0 to 1. */
  clearWidth: number
  clearHeight: number
  /** Chance of adjoining squares, from 0 to 1. */
  pairs: number
  speed: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
