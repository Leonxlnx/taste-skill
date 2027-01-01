export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  source: string
  destination: string
  unit: string
  items: { name: string; size: number }[]
  progress: number
  duration: number
  blocks: number
  stroke: number
  gap: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
