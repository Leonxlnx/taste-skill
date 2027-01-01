export interface Options {
  label: string
  images: {
    src: string
    alt: string
    /** Focus of the portrait crop in percent from the left and top. */
    x?: number
    y?: number
    /** Optional circle measured in the original photograph, all in pixels. */
    pixelWidth?: number
    centerX?: number
    centerY?: number
    radius?: number
  }[]
  paper?: string
  /** One large object picked from a single orbit of three or more round subjects. */
  roundFocus?: boolean
  /** Positions in each complete ring. The sequence repeats to fill empty slots. */
  outerCount?: number
  innerCount?: number
  /** Overall diameter as a percentage of the smaller available dimension. */
  diameter?: number
  /** Inner hole radius as a fraction of the full radius. */
  hole?: number
  /** Space between tracks as a fraction of the full radius. */
  gap?: number
  /** Preferred width divided by height, limited by available circumference. */
  aspect?: number
  /** Initial clockwise offsets from twelve o'clock in degrees. */
  outerAngle?: number
  innerAngle?: number
  /** Zero-based source index of the first image on each ring. */
  outerStart?: number
  innerStart?: number
  /** Height of an inner print relative to an outer print. */
  innerScale?: number
  /** Optical softness in pixels near the rightmost edge, at 600px diameter. */
  edgeBlur?: number
  /** Duration of a single detent in milliseconds. Use zero for direct input. */
  settle?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
