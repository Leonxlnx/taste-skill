export interface Station {
  name: string
  /** Fraction along the visible horizontal span, 0.03 to 0.96. */
  position: number
  /** Height above the local horizon in fractions of the left edge height. */
  inset: number
}

export interface Options {
  label: string
  /** Local raster used as surface relief. */
  texture: string
  /** Palette values use six-digit hex notation. */
  space: string
  deep: string
  /** Surface color at the left of the arc, fading into ice at the far end. */
  dawn: string
  ice: string
  rim: string
  signal: string
  pulse: string
  wing: string
  trim: string
  grain: number
  relief: number
  seed: number
  stars: number
  brightness: number
  lineWeight: number
  /** Fraction of a route covered by its luminous tail. */
  trail: number
  /** Fraction of the width where the curve exits the top of a wide frame. */
  span: number
  /** Fraction of the height where the curve intersects the left edge. */
  height: number
  /** Quadratic contribution to the slope. */
  curve: number
  /** Zero omits the orbiter. */
  craftScale: number
  craftX: number
  craftY: number
  /** Roll of the orbiter, in degrees. */
  bank: number
  /** Optional transparent replacement image. Empty uses the procedural model. */
  src: string
  speed: number
  interactive: boolean
  stations: Station[]
  onSelect?: (station: Station | null) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
