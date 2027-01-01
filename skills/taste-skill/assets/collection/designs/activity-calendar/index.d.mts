export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  startDate: string
  days: string
  timestamps: string
  timezone: string
  unit: string
  levels: string
  sweep: number
  rounding: number
  gap: number
  highlight: number
  unitSingular: string
  locale: string
  useStartDate: boolean
  missing: string
  empty: string
  previous: string
  next: string
  dayLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
