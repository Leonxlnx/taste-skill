export interface Options {
  image?: string
  eyebrow?: string
  title?: string
  credit?: string
  label?: string
  /** Paper, ink and grip colors. */
  colors?: string[]
  /** Idle window side relative to the shorter image edge. */
  window?: number
  /** Number of pixels across the coarse layer before resampling. */
  sample?: number
  /** Full-frame magnification while pressed. */
  zoom?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
