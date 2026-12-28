export interface Options {
  /** Local photographs in list order. */
  images?: string[]
  /** A title for every photograph. */
  titles?: string[]
  title?: string
  /** Paper, ink and active row colors. */
  colors?: string[]
  /** Zero-based initial selection. */
  start?: number
  /** Softening radius in CSS pixels for adjacent rows. */
  blur?: number
  /** Desktop frame size. */
  scale?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
