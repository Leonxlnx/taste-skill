export interface Options {
  image?: string
  title?: string
  italic?: string
  body?: string
  credit?: string
  /** Paper, ink and exposed strip colors. */
  colors?: string[]
  /** Number of independently moving photo strips. */
  bands?: number
  /** Maximum travel in frame widths. */
  travel?: number
  /** Opacity of the thin scan lines. */
  scan?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
