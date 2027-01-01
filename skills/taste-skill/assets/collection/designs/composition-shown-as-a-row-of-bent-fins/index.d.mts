export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  contributions: { name: string; value: number }[]
  unit: string
  precision: number
  fins: number
  bend: number
  reach: number
  focal: number
  split: number
  width: number
  fade: number
  summary: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
