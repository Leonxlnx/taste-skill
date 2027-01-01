export interface Options {
  font: string
  captionFont: string
  paper: string
  colors: string[]
  ink: string
  axis: { name: string; level: number }[]
  step: number
  budget: number
  layers: number
  light: number
  fill: number
  unit: string
  labels: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
