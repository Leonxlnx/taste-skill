export interface Photo {
  image: string
  alt: string
  /** Blank column pitches after this picture, in addition to the normal gutter. */
  after: number
}
export interface Row {
  title: string
  /** First cell origin in column pitches. */
  offset: number
  photos: Photo[]
}

export interface Options {
  label: string
  title: string
  font: string
  weight: number
  /** Letter spacing in em. */
  letterSpacing: number
  /** Target heading width as a fraction of stage width. */
  titleWidth: number
  /** Amount of paper revealed beneath the title, 0 to 1. */
  clearance?: number
  background: string
  ink: string
  /** Number of column pitches across the stage. */
  columns: number
  phoneColumns: number
  ratio: number
  /** Horizontal and vertical gutters in thumbnail widths. */
  gapX: number
  gapY: number
  /** Row near the middle of the opening view, zero based. */
  initialRow: number
  /** Opacity of the dark layer behind the open photograph. */
  dim: number
  /** Maximum expanded width as a fraction of stage width. */
  zoom: number
  phoneZoom: number
  /** Time to enlarge a selected work. */
  seconds: number
  /** Coasting time constant in seconds, zero disables momentum. */
  inertia: number
  rows: Row[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
