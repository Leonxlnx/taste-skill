export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  title: string
  clusters: { name: string; nodes: { name: string; detail: string; note: string; src: string; port: number }[] }[]
  active: number
  hatch: number
  edge: number
  showGrid: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
