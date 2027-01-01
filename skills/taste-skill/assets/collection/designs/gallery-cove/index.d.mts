export interface Options {
  label: string
  images: {
    src: string
    alt: string
    title: string
    category?: string
    subject?: string
    /** Focus of the photograph in percent from the left and top. */
    x?: number
    y?: number
  }[]
  ground?: string
  ink?: string
  font?: string
  detailFont?: string
  titleScale?: number
  titleWeight?: number
  detailWeight?: number
  /** Let the focused image dispatch cove:open by tap, Enter or Space. */
  activate?: boolean
  /** Approximate number of columns across the centre of the wall. */
  columns?: number
  compactColumns?: number
  /** Flat panel width divided by height. */
  aspect?: number
  /** Joint and corner radius expressed as percentages of panel width. */
  gap?: number
  rounding?: number
  /** Angle in degrees between adjacent panels on each axis. Zero flattens that axis. */
  bendX?: number
  bendY?: number
  /** Perspective distance in multiples of the larger viewport dimension. */
  perspective?: number
  /** Fraction of light at the rim, between 0 and 1. */
  edgeLight?: number
  /** Number of photographs by which each new row advances. */
  rowStep?: number
  /** First centred image index, counting from zero. */
  start?: number
  /** Time in milliseconds to move one panel. */
  settle?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
