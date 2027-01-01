export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  sets: { name: string; parts: { name: string; value: number }[] }[]
  unit: string
  singular: string
  allLabel: string
  totalLabel: string
  chartLabel: string
  choiceLabel: string
  unavailable: string
  ofLabel: string
  markLabel: string
  aggregateLabel: string
  first: number
  markValue: number
  showMarks: boolean
  precision: number
  transition: number
  lift: number
  gap: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
