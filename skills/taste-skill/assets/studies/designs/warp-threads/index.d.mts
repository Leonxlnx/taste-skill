export interface Options {
  eyebrow?: string
  title?: string
  italic?: string
  description?: string
  /** Palette in yarn order. The first pair sets the label colors. */
  colors?: string[]
  /** A repeating sequence of palette indices, one digit per thread. */
  pattern?: string
  /** Yarn spacing at a host width of 1120 pixels. */
  spacing?: number
  /** Bend strength as a fraction of the fabric width. */
  pull?: number
  /** Rate at which a disturbed thread settles. */
  tension?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
