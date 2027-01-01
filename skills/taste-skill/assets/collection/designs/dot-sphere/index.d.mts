export interface Options {
  alt: string
  background: string
  haze: string
  shadow: string
  mid: string
  light: string
  core: string
  spark: string
  /** Particle budget between 500 and 26000. */
  count: number
  seed: number
  /** Fraction of the smaller host dimension occupied by the cloud. */
  scale: number
  dotSize: number
  /** Surface variation and stray particle distance. */
  roughness: number
  /** Width of the curved cut through the shell, between 0 and 1. */
  openness: number
  /** Orientation in radians. */
  pitch: number
  yaw: number
  roll: number
  /** A zero freezes ambient drift. */
  speed: number
  turbulence: number
  glow: number
  interactive: boolean
}

export declare function mount(root: HTMLElement, options: Options): () => void
