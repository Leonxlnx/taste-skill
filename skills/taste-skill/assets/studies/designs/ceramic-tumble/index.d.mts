export interface Options {
  title?: string
  mat?: string
  typeColor?: string
  background?: string
  copper?: string
  jade?: string
  chalk?: string
  umber?: string
  /** Number of moving forms, clamped to 12–62. */
  pieces?: number
  /** Multiplier for the tumbling motion. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
