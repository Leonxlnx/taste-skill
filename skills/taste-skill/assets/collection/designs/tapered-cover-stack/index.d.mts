export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string }[]
  gap: number
  taper: number
  drop: number
  ratio: number
  shadow: number
  backdrop: string
  letterspace: number
  size: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
