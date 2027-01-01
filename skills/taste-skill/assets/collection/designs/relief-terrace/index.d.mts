/** Hex colors accept three or six digits, including the leading #. */
export interface Options {
  /** Color of the deepest recesses and shadows. */
  background?: string
  /** Cap shade, cap light, vertical wall, reflected strip light. */
  colors?: readonly string[]
  /** Tile size multiplier from 0.55 to 2.6. Larger values reduce the visible count. */
  scale?: number
  /** Color contrast from 0 to 1.7. */
  strength?: number
  /** Initial camera yaw in degrees, from -180 to 180. */
  angle?: number
  /** Camera height in degrees above the horizontal, from 16 to 72. */
  elevation?: number
  /** Vertical relief from 0 for flush tiles to 2 for deep steps. */
  depth?: number
  /** Nominal tile count on the long side from 3 to 12, before scaling. */
  columns?: number
  /** Probability that a cell carries a raised quarter round, from 0 to 1. */
  curves?: number
  /** Width of edge highlights from 0 to 3. */
  bevel?: number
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
