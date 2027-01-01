export interface Place {
  /** Stable, unique name or identifier used in routes. */
  id: string
  longitude: number
  latitude: number
}

export interface Route {
  from: string
  to: string
  /** Peak altitude in sphere radii, 0 to 1. */
  lift: number
  /** Use the pale beam color along this entire route. */
  bright: boolean
}

export interface Options {
  label: string
  /** North-up equirectangular image. White land and black water. */
  landMask: string
  /** Palette values use six-digit hex notation. */
  space: string
  night: string
  shallows: string
  rim: string
  land: string
  line: string
  beam: string
  /** Secondary light on the shadow side. */
  backlight: string
  /** Approximate number of samples from pole to pole, 35 to 285. */
  density: number
  dotScale: number
  lineWeight: number
  stars: number
  /** Clockwise from the right, in degrees. */
  lightAngle: number
  longitude: number
  latitude: number
  roll: number
  /** Fractional center in the parent box. */
  centerX: number
  centerY: number
  scale: number
  /** Degrees per second before applying speed. */
  rotation: number
  /** Zero freezes motion while retaining manual rotation. */
  speed: number
  interactive: boolean
  places: Place[]
  routes: Route[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
