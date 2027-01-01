export interface Options {
  /** Use series for all three constructions, or crystal, bars or orb for one. */
  piece?: string
  /** Front elevation. Divide rows with /, use . for empty or digits 1-9 for reach. */
  pattern?: string
  /** Camera elevation, 12 to 65 degrees. True isometric at 35.264. */
  elevation?: number
  /** Relative depth stagger, 0 to 2.2. */
  relief?: number
  facets?: number
  satellites?: number
  rings?: number
  orbitAngle?: number
  separation?: number
  gloss?: number
  hueShift?: number
  background?: string
  /** Base color of the pale ceramic faces. */
  material?: string
  /** Six repeating spectral colors for the glass. */
  colors?: string[]
  /** Relative scale of the artwork. */
  scale?: number
  /** Relative spacing in the series, from 0.73 to 1.24. */
  spacing?: number
  /** Adjust the viewing angle, in degrees from -25 to 25. */
  tilt?: number
  /** Spread of the colors across each facet, from 0.32 to 1.64. */
  dispersion?: number
  /** Strength of fine texture, from zero to one. */
  grain?: number
  /** Deterministic variation, from zero to 2147483647. */
  seed?: number
  /** Optional animation speed from zero to four. Zero keeps the artwork still. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
