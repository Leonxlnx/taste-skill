export interface Options {
  paper?: string
  thread?: string
  bead?: string
  glint?: string
  web?: string
  /** Point count on large screens. Narrow surfaces use a reduced population. */
  points?: number
  /** Connection radius as a fraction of the geometric mean of width and height. */
  reach?: number
  /** Drift speed. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
