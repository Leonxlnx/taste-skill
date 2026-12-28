export interface Options {
  title: string
  lead: string
  image: string
  alt: string
  before: string
  low: string
  between: string
  high: string
  after: string
  /** Samples along each side, between 12 and 72. */
  samples: number
  /** Exposure multiplier between 0 and 2.5. */
  exposure: number
  /** Duration of each sensor response in milliseconds. */
  duration: number
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
