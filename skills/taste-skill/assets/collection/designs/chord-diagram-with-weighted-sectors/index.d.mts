export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  stops: string[]
  flows: { from: number; to: number; amount: number }[]
  units: string
  emphasis: number
  gap: number
  depth: number
  bend: number
  opacity: number
  direction: boolean
  angle: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
