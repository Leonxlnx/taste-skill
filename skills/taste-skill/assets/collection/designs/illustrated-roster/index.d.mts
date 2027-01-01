export interface Options {
  mode: string
  title: string
  note: string
  unit: string
  first: number
  items: { name: string; value: number; src: string; records: { name: string; detail: string; image: string }[] }[]
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  columns: number
  density: number
  grain: number
  scale: number
  seed: number
  shadow: number
  size: number
  empty: string
  picker: string
  previous: string
  next: string
  singular: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
