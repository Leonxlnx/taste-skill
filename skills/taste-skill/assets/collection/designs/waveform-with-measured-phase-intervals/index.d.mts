export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  waves: { cycles: number; phase: number; amplitude: number }[]
  events: number[]
  primary: number
  active: number
  unit: string
  length: number
  grid: number
  samples: number
  stroke: number
  fixedEvents: boolean
  axisLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
