/** Hex colors accept three or six digits, including the leading #. */
export interface Options {
  /** Color outside the sweep. */
  background?: string
  /** Outside band, lower sweep, central dye, highlight, rear wing. */
  colors?: readonly string[]
  /** Band width multiplier from 0.55 to 2.6. Leaves the bend axis anchored. */
  scale?: number
  /** Color contrast from 0 to 1.7. */
  strength?: number
  /** Initial horizontal placement from 0 to 1. The default 0.5 keeps the complete bend in view. */
  centerX?: number
  /** Curvature multiplier from 0.2 to 1.8. */
  bend?: number
  /** Width of the crossing lip from 0.24 to 1.8. */
  fold?: number
  /** Approximate density of the warp threads across the material, from 0 to 800. */
  fibers?: number
  /** Fine surface texture, from 0 to 1. */
  grain?: number
  /** Reflect the entire composition horizontally. */
  mirror?: boolean
  /** Integer from 0 to 4294967295. Equal seeds repeat the composition. */
  seed?: number
  /** Motion multiplier from 0 to 4. Set to 0 for a static frame. */
  speed?: number
  /** Enable direct manipulation, arrow keys, Home, End and Escape to reset. */
  interactive?: boolean
}

export declare function mount(root: HTMLElement, options?: Options): () => void
