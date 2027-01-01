export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  milestones: { day: number; name: string; date: string }[]
  first: number
  depth: number
  bends: number
  amplitude: number
  phase: number
  width: number
  light: number
  ticks: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
