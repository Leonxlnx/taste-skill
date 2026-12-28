export interface Options {
  /** Local image used for the optical wedges. */
  image?: string
  title?: string
  prompt?: string
  background?: string
  ink?: string
  metal?: string
  shine?: string
  /** Seconds to hold before opening the mirrored image. */
  holdTime?: number
  /** Even number of reflections, rounded between 4 and 18. */
  reflections?: number
  /** Idle rotation multiplier. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
