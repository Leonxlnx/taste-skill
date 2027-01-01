export interface Line {
  text: string
  translation: string
  /** Horizontal displacement from center in fractions of the frame width. */
  offset: number
}

export interface Lettering {
  font: string
  weight: number
  italic: boolean
  /** Letter spacing in em. */
  tracking: number
}

export interface Options {
  /** Language tags used to pronounce both versions. */
  language: string
  translationLanguage: string
  lines: Line[]
  original: Lettering
  translated: Lettering
  /** Maximum share of the frame allocated to the inscription. */
  size: number
  /** Line pitch in em. */
  leading: number
  translationScale: number
  ink: string
  background: string
  deep: string
  light: string
  wash: string
  /** Fraction of the composition width occupied by the lens. */
  diameter: number
  startX: number
  startY: number
  /** Radial magnification and edge color separation as fractions of the radius. */
  refraction: number
  dispersion: number
  grain: number
  /** Set to zero for a stationary field. */
  speed: number
  /** Milliseconds to expand the translation on activation. */
  transition: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
