export interface Options {
  font: string
  paper: string
  colors: string[]
  rows: { name: string; sequence: string }[]
  columns: number
  seam: number
  rounding: number
  interval: number
  speed: number
  stagger: number
  foldTime: number
  depth: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
