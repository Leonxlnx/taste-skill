export interface Options {
  /** Four characters, with spaces removed. */
  word?: string
  ink?: string
  paper?: string
  /** Gutter as a fraction of the shorter side. */
  gap?: number
  /** Maximum travel of the shared boundary. */
  fold?: number
  /** Speed of automatic resizing. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
