export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  teams: { name: string; scores: string }[]
  dates: string
  order: string
  period: number
  window: number
  start: number
  view: string
  stroke: number
  bend: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
