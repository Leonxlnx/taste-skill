export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  timeUnit: string
  items: { name: string; parent: number; start: number; end: number; ticks: string }[]
  focus: number
  thickness: number
  pack: boolean
  showLinks: boolean
  grid: number
  roundness: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
