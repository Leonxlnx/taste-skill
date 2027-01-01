export interface Point {
  name: string
  longitude: number
  latitude: number
}

export interface Link {
  from: Point
  to: Point
  color: string
  /** Fraction of the radius at the highest point, 0 to 0.7. */
  lift: number
}

export interface Options {
  label: string
  /** White land on black, north at top, equirectangular projection. */
  landMask: string
  /** Colors use six-digit hex notation. */
  paper: string
  /** Omit the paper outside the limb, leaving the halo intact. */
  transparent: boolean
  ink: string
  wash: string
  halo: string
  /** Latitude bands across the entire sphere, 32 to 300. */
  density: number
  opacity: number
  dotScale: number
  lineWeight: number
  centerX: number
  /** Fractional center. Vertical bias is reduced in tall boxes. */
  centerY: number
  scale: number
  longitude: number
  latitude: number
  /** Camera angle clockwise in degrees. */
  roll: number
  /** Amplitude of the oscillation in longitude, in degrees. */
  sway: number
  /** Duration of one full oscillation in seconds. */
  cycle: number
  speed: number
  /** False lets clicks pass through a decorative instance. */
  interactive: boolean
  links: Link[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
