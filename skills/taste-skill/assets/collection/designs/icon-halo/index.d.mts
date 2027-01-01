export interface Options {
  alt: string
  background: string
  /** Center of the lit aperture. Colors use six-digit hex notation. */
  center: string
  bloom: string
  shadow: string
  core: string
  /** Transparent mark with a single, strong silhouette. */
  silhouette: string
  /** Show the original mark in place of its clipped icon mosaic. */
  preserveColor: boolean
  /** Transparent illustrations in source order. */
  icons: string[]
  /** Number of particles in the outer ring. */
  count: number
  seed: number
  scale: number
  /** Inner opening as a fraction of the full radius. */
  aperture: number
  /** Mark size relative to the aperture. */
  markSize: number
  iconSize: number
  /** Multiplier for edge shading and reflections. */
  depth: number
  /** Rotation and position variance. */
  scatter: number
  /** Initial rotation in degrees. */
  orientation: number
  /** Automatic rotation in degrees per second, or zero to hold. */
  turn: number
  /** Angular inertia after release, from zero to one. */
  coast: number
  interactive: boolean
}

export declare function mount(root: HTMLElement, options: Options): () => void
