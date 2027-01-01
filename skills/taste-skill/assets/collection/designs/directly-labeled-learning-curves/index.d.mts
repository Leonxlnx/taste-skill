export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  unit: string
  phase: string
  start: number
  series: { name: string; start: number; samples: string; anchor: number }[]
  width: number
  smooth: boolean
  grid: number
  highlight: number
  focus: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
