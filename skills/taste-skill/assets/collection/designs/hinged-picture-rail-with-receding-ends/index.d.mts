export interface Options {
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  colors: string[]
  items: { name: string; src: string }[]
  height: number
  fold: number
  perspective: number
  gutter: number
  shade: number
  aspect: number
  returnWidth: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
