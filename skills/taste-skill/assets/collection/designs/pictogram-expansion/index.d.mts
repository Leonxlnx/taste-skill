export interface Options {
  items: { name: string; src: string; productImage: string }[]
  paper: string
  ink: string
  colors: string[]
  first: number
  columns: number
  side: number
  scale: number
  depth: number
  contrast: number
  projection: number
  lag: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
