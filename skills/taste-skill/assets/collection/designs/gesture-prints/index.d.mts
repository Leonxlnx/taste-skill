export interface Cover {
  image: string
  alt: string
  /** Embedded cover lettering. Use a single character with the letter treatment. */
  title: string
  layout: 'photo' | 'upper' | 'lower' | 'margin' | 'band' | 'letter'
  paper: string
  ink: string
  font: string
  weight: number
  /** Percentage of the individual print width. */
  fontSize: number
}

export interface Options {
  label: string
  background: string
  /** Number of visible prints, including the leading image. */
  count: number
  /** Outside width divided by height. */
  ratio: number
  /** Fraction of the short stage dimension. */
  size: number
  /** Distance per impression measured in print widths. */
  spacing: number
  /** Initial sweep in degrees. */
  arc: number
  /** Angle at the leading end of the initial arc, in degrees. */
  tilt: number
  /** Fraction of the tail that fades. */
  fade: number
  /** Settle time after a new impression. */
  seconds: number
  covers: Cover[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
