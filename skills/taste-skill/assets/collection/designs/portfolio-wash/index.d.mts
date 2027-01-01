export interface Project {
  image: string
  title: string
  category: string
  detail: string
  /** Use image for an existing screenshot with its own typography. */
  layout: 'split' | 'horizon' | 'bleed' | 'inset' | 'image'
  paper: string
  ink: string
  font: string
  weight: number
  /** Percentage of the individual preview width. */
  fontSize: number
}

export interface Options {
  background: string
  tint: string
  /** Wash alpha at the start and end of the fade. */
  topOpacity: number
  bottomOpacity: number
  /** Vertical fractions of the stage. */
  fadeStart: number
  fadeEnd: number
  /** Visible column pitches. Fractional counts keep the outer projects cropped. */
  columns: number
  phoneColumns: number
  ratio: number
  /** Fractions of the individual preview width. */
  gap: number
  radius: number
  /** Row starts as fractions of one column pitch. */
  offsets: number[]
  /** Maximum pointer movement in column pitches. Zero fixes the rows in place. */
  parallax: number
  /** Disable to use every image as a finished project preview. */
  showType: boolean
  captionFont: string
  projects: Project[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
