export interface Line {
  text: string
  italic: boolean
}

export interface Photograph {
  image: string
  alt: string
  /** Display width divided by height, before the flight. */
  ratio: number
  /** Local multiplier on the size calculated from depth. */
  scale: number
  /** Object position, normalized from 0 to 1. */
  focusX: number
  focusY: number
  /** Nudges in fractions of the composition width and height. */
  offsetX: number
  offsetY: number
}

export interface Options {
  lines: Line[]
  /** Optional existing title or element. Its plain text and explicit line breaks override the sample text. */
  heading?: string | HTMLElement
  font: string
  weight: number
  /** Letter spacing and line pitch in em. */
  tracking: number
  leading: number
  margin: number
  ink: string
  paper: string
  grain: number
  /** Width of the lead photograph as a fraction of the composition. */
  photoSize: number
  spread: number
  opacity: number
  progress: number
  /** In embedded mode use a button or flock:seek instead of nesting a scroll area. */
  scrollable?: boolean
  /** Keep original glyph widths on irregular or narrow stages. */
  naturalWidth?: boolean
  /** Minimum fraction of the mount height available to the image layout (0–1). */
  fieldHeight?: number
  /** Additional scroll travel in panel heights. */
  travel: number
  /** Activation time in milliseconds. */
  duration: number
  /** Accessible name of the photograph toggle. */
  action: string
  photos: Photograph[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
