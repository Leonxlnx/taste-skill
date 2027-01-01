export interface Frame {
  title: string
  /** Photo URL. Use an empty string to keep the solid backdrop. */
  src: string
  /** Focal point for object-fit cover, in percentages. */
  focusX?: number
  focusY?: number
  /** Optional enlargement about the focal point, from 1 to 2.5. */
  zoom?: number
}

export interface Options {
  label: string
  /** Number of filled points, one-based for a sequence or zero for an empty fraction. */
  value: number
  /** One radial point per entry. Use total to show a statistic over a single photo. */
  items: Frame[]
  /** Optional positive integer denominator. Missing images reuse the first entry. */
  total?: number
  interactive: boolean
  showTitle: boolean
  font: string
  captionFont: string
  weight: number
  /** Degrees from right, clockwise, so -90 places the first point at the top. */
  startAngle: number
  /** Radius as a fraction of the smaller side of the host. */
  radius: number
  dotScale: number
  lineWidth: number
  /** Radius of the clear center divided by the outside radius. */
  innerGap: number
  ink: string
  highlight: string
  shade: string
  opacity: number
  /** Extra opacity of the soft shade localized behind the count. */
  centerShade: number
  /** Transition duration in milliseconds. Use zero for direct changes. */
  duration: number
  onChange?: (value: number, total: number, frame: Frame | null) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
