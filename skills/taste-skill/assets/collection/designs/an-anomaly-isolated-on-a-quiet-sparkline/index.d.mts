export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  samples: string
  baseline: number
  mode: string
  threshold: number
  unit: string
  timeUnit: string
  step: number
  start: number
  measure: string
  focus: number
  fill: number
  stroke: number
  events: { start: number; end: number; label: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
