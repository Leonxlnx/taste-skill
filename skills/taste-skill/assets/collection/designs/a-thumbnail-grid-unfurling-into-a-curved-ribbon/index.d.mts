export interface Options {
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  opened: boolean
  paper: string
  colors: string[]
  items: { name: string; src: string }[]
  columns: number
  gutter: number
  arc: number
  shade: number
  width: number
  aspect: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
