/** Hex colors accept three or six digits, including the leading #. */
export interface Options {
  /** Color at the top of the printed field. */
  background?: string
  /** Gradient end, wave ink, dash ink. */
  colors?: readonly string[]
  /** Cell spacing multiplier, from 0.55 to 2.6. Does not scale the aperture. */
  scale?: number
  /** Ink opacity multiplier, from 0 to 1.7. */
  strength?: number
  /** Initial horizontal center as a fraction of canvas width, from 0 to 1. */
  centerX?: number
  /** Vertical center as a fraction of canvas height, from 0 to 1. */
  centerY?: number
  /** Radius multiplier from 0.2 to 2.4. At 1, the diameter spans 91.2% of the short side. */
  radius?: number
  /** Inner radius as a fraction of the outer radius, from 0 to 0.92. */
  opening?: number
  /** Nominal column count across the diameter, from 6 to 48. */
  columns?: number
  /** Clockwise stroke angle from the horizontal, in degrees. */
  angle?: number
  /** Peak wave offset as a fraction of cell pitch, from 0 to 0.18. */
  amplitude?: number
  /** Number of undulations along a single stroke, from 0.5 to 5. */
  cycles?: number
  /** Line weight multiplier, from 0.25 to 2.5. */
  stroke?: number
  /** Dash length as a fraction of cell pitch, from 0.08 to 0.9. */
  dashLength?: number
  /** Integer from 0 to 4294967295. Equal seeds repeat the composition. */
  seed?: number
  /** Motion multiplier from 0 to 4. Set to 0 for a static frame. */
  speed?: number
  /** Enable direct manipulation, arrow keys, Home, End and Escape to reset. */
  interactive?: boolean
}

export declare function mount(root: HTMLElement, options?: Options): () => void
