export interface Options {
  title?: string
  caption?: string
  water?: string
  depth?: string
  blue?: string
  back?: string
  light?: string
  fin?: string
  ink?: string
  /** Number of fish, between 100 and 1200. */
  population?: number
  /** Steering response from 0.2 to 2. */
  response?: number
  /** Multiplier for ambient swimming. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
