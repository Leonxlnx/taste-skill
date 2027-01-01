export interface Options {
  title: string
  unit: string
  labels: string[]
  items: { name: string; values: number[] }[]
  first: number
  precision: number
  ceiling: number
  cell: number
  divisions: number
  lines: number
  stroke: number
  strength: number
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  choose: string
  empty: string
  missing: string
  previous: string
  next: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
