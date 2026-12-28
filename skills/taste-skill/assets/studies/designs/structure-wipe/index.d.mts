export interface Options {
  /** Local architecture photograph. */
  image?: string
  alt?: string
  paper?: string
  lines?: string
  /** Edge contrast needed to retain a contour. */
  threshold?: number
  /** Length of each tile as a fraction of the short side. */
  blockSize?: number
  /** Share of the image uncovered by the initial movement. */
  opening?: number
  /** Entry and tracking speed. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
