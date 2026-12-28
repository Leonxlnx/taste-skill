export interface Options {
  title?: string
  prompt?: string
  warm?: string
  cool?: string
  paper?: string
  /** Number of fine strokes on each side, from 10 to 90. */
  strands?: number
  /** Higher values give tighter turns. */
  tension?: number
  /** Multiplier for thread movement. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
