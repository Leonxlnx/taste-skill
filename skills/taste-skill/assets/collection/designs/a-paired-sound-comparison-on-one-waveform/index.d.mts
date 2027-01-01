export interface Options {
  /** Put the two track names and controls in the host when layout is Takes. */
  waveOnly?: boolean
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  leftTitle: string
  rightTitle: string
  first: string
  second: string
  active: string
  mode: string
  period: number
  unit: string
  windowStart: number
  windowEnd: number
  falloff: number
  columns: number
  weight: number
  showOther: boolean
  transition: number
  fontWeight: number
  showReadout: boolean
  layout: string
  firstLength: number
  secondLength: number
  firstMarks: string
  secondMarks: string
  locale: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
