export interface Options {
  font: string
  captionFont: string
  image: string
  paper: string
  ink: string
  colors: string[]
  first: string
  second: string
  unit: string
  ceiling: number
  entries: { name: string; first: number; second: number }[]
  tint: number
  weight: number
  dash: number
  grain: number
  gutter: number
  precision: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
