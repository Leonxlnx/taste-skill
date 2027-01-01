export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  history: string
  scenarios: { name: string; series: string }[]
  unit: string
  start: number
  step: number
  timeUnit: string
  note: string
  active: number
  compare: boolean
  threshold: number
  thickness: number
  opacity: number
  showGrid: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
