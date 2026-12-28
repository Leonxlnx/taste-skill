export interface Options {
  image?: string
  eyebrow?: string
  title?: string
  description?: string
  tint?: string
  ink?: string
  /** Approximate horizontal pane count in a landscape view. */
  columns?: number
  /** Dissolving distance relative to the shorter edge. */
  radius?: number
  /** Amount of local image displacement. */
  refraction?: number
  /** Seconds for the mineral edges to regrow. */
  restore?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
