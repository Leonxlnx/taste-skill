export interface Options {
  /** Local photographs in timeline order. */
  images?: string[]
  /** A caption for every frame. */
  titles?: string[]
  title?: string
  /** Paper, ink and active frame register. */
  colors?: string[]
  /** Vertical travel relative to the stage height. */
  spread?: number
  /** Expanded image size. */
  scale?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
