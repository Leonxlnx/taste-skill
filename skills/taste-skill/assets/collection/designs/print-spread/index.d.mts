export interface Print {
  image: string
  alt: string
  kind: 'poster' | 'photo' | 'stamp'
  /** A handwritten note below the image when kind is photo. */
  caption: string
  /** Outside paper width divided by height. */
  ratio: number
  /** Center coordinates, fractions of the composition. */
  x: number
  y: number
  phoneX: number
  phoneY: number
  /** Fraction of the landscape composition width. */
  width: number
  /** Clockwise rotation in degrees. */
  angle: number
}

export interface Options {
  label: string
  background: string
  paper: string
  ink: string
  font: string
  /** Multipliers for center distances, print widths and print angles. */
  spread: number
  scale: number
  tilt: number
  shadowOpacity: number
  /** Time for the prints to fan out. */
  seconds: number
  animateIn: boolean
  /** Set to false for an illustration inside a scrolling story. No controls or drag interception. */
  interactive?: boolean
  /** Back to front. */
  prints: Print[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
