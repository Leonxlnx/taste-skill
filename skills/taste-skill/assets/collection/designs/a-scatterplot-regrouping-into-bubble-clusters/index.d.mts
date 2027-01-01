export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  groups: string[]
  items: { name: string; group: number; x: number; y: number; value: number }[]
  columns: number
  padding: number
  view: string
  units: string
  xName: string
  yName: string
  duration: number
  labels: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
