/** Hex colors accept three or six digits, including the leading #. */
export interface Options {
  /** Color of the unlit field. */
  background?: string
  /** Saturated halo, luminous core, etched marks. */
  colors?: readonly string[]
  /** Edge from which the light enters. */
  edge?: 'bottom' | 'top' | 'left' | 'right'
  /** From 0 to 1 along the selected edge. Measure from the left or from the bottom on vertical edges. */
  position?: number
  /** Overall pool size from 0.55 to 2.6 with a square root response. */
  scale?: number
  /** Color contrast from 0 to 1.7. */
  strength?: number
  /** Width parallel to the edge, from 0.2 to 2.8. */
  spread?: number
  /** Reach into the field, from 0.12 to 2.6. */
  rise?: number
  /** Target lattice density across the long dimension, from 30 to 600. */
  columns?: number
  /** Maximum etched mark opacity from 0 to 1. */
  texture?: number
  /** Fine surface texture, from 0 to 1. */
  grain?: number
  /** Integer from 0 to 4294967295. Equal seeds repeat the composition. */
  seed?: number
  /** Motion multiplier from 0 to 4. Set to 0 for a static frame. */
  speed?: number
  /** Enable direct manipulation, arrow keys, Home, End and Escape to reset. */
  interactive?: boolean
}

export declare function mount(root: HTMLElement, options?: Options): () => void
