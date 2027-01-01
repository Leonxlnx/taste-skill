export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  labels: string[]
  items: { name: string; shape: string; marker: string; image: string; values: number[]; reference: number[] }[]
  unit: string
  seriesLabel: string
  referenceLabel: string
  label: string
  chooseLabel: string
  empty: string
  missing: string
  ceiling: number
  first: number
  columns: number
  precision: number
  stroke: number
  contrast: number
  point: number
  scale: number
  division: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
