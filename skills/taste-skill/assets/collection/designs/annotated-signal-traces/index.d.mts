export interface Options {
  font: string
  captionFont: string
  paper: string
  colors: string[]
  ink: string
  stroke: number
  fade: number
  guideCount: number
  series: { name: string; field: string; unit: string; pin: number; shape: string; data: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
