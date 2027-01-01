export interface Mark {
  /** Also serves as the accessible name of an image-only logo. */
  name: string
  src: string
  paper: string
  ink: string
  /** Use image for a complete wordmark, row or stack to compose an icon and name. */
  layout: 'row' | 'stack' | 'image'
  scale: number
}
export interface Options {
  label: string
  pauseLabel: string
  playLabel: string
  stepLabel: string
  font: string
  weight: number
  paper: string
  shadow: string
  shadowOpacity: number
  columns: number
  /** Add lanes in short, wide slots while keeping at least two marks per extra lane. */
  fitColumns: boolean
  /** The following four distances use one tile width as the unit. */
  gap: number
  inset: number
  crop: number
  radius: number
  /** Vertical phase in fractions of a tile plus its gap. */
  stagger: number
  markScale: number
  /** Signed pitches per second. Zero holds a still arrangement. */
  speed: number
  interactive: boolean
  /** Row-major order. Each column repeats its own slice of the array. */
  marks: Mark[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
