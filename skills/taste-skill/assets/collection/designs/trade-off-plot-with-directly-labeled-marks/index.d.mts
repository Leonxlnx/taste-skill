export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  data: { name: string; src: string; x: number; y: number }[]
  nx: number
  ny: number
  icon: number
  favored: number
  xLabel: string
  xUnit: string
  yLabel: string
  yUnit: string
  frontier: boolean
  preferHigherX: boolean
  preferHigherY: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
