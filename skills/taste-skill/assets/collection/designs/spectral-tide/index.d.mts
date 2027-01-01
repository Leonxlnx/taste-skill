/** Hex colors accept three or six digits, including the leading #. */
export interface Options {
  /** Color of the field and the clear lens opening. */
  background?: string
  /** Warm fringe, middle fringe, cool fringe, outer shadow. */
  colors?: readonly string[]
  /** Radius multiplier from 0.55 to 2.6 with a compressed response to keep the arcs in view. */
  scale?: number
  /** Color contrast from 0 to 1.7. */
  strength?: number
  /** Initial horizontal center as a fraction of canvas width, from 0 to 1. */
  centerX?: number
  /** Vertical center as a fraction of canvas height, from 0 to 1. */
  centerY?: number
  /** Radius of the innermost fringe relative to the main wave, from 0.25 to 0.79. */
  opening?: number
  /** Number of fine interior fringes, from 1 to 6. */
  rings?: number
  /** Separation of the color channels, from 0.32 to 1.65. */
  dispersion?: number
  /** Angular displacement of the outer refractions, from 0 for a smooth lens to 2. */
  roughness?: number
  /** Number of independently pulsing ray clusters, from 0 to 110. */
  bursts?: number
  /** Integer from 0 to 4294967295. Equal seeds repeat the composition. */
  seed?: number
  /** Motion multiplier from 0 to 4. Set to 0 for a static frame. */
  speed?: number
  /** One retains native resolution. Use 2–16 for a stepped edge in CSS pixels. */
  pixelStep?: number
  /** Enable direct manipulation, arrow keys, Home, End and Escape to reset. */
  interactive?: boolean
}

export declare function mount(root: HTMLElement, options?: Options): () => void

export interface TideMeter { level?: number; bands?: number[] | Float32Array }
