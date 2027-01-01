export interface Options {
  /** The first visible grapheme is the aperture, unless wholeWord is enabled. */
  letter: string
  /** A short, shaped run of up to twelve graphemes. */
  wholeWord?: boolean
  /** Set false to let wheels and touch gestures scroll the page. */
  scrollable?: boolean
  image: string
  alt: string
  font: string
  weight: number
  italic: boolean
  background: string
  /** Solid ink while the photograph loads or if it is unavailable. */
  fallback: string
  /** Fraction of the limiting frame dimension, from 0.25 to 1. */
  size: number
  /** Horizontal proportion of the glyph, from 0.5 to 2. */
  widthRatio: number
  /** Object position on each axis, from 0 to 1. */
  focusX: number
  focusY: number
  /** Initial photo magnification. Ends at a cover crop. */
  closeUp: number
  /** Scroll distance in panel heights. */
  travel: number
  /** Open or close time on activation in milliseconds. */
  duration: number
  /** Initial reveal fraction, from 0 to 1. */
  progress: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
