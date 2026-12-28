export interface Options {
  /** Local image to sample in a square crop. */
  image?: string
  alt?: string
  paper?: string
  /** Initial subdivision level. Zero begins with one circle. */
  opening?: number
  /** Final subdivision level, from 4 to 7. */
  detail?: number
  /** Fraction of stage height occupied by the mosaic. */
  scale?: number
  /** Speed of each opening movement. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
