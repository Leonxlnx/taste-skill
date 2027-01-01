export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  noData: string
  regions: { code: string; name: string; x: number; y: number; value: string }[]
  unit: string
  missing: string
  low: number
  high: number
  gutter: number
  radius: number
  focus: number
  legend: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
