export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; image: string; link: string; inset: number }[]
  columns: number
  phoneColumns: number
  dwell: number
  fade: number
  trail: number
  first: number
  emboss: boolean
  rules: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
