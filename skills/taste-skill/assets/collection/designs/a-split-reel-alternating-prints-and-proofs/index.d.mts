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
  items: { name: string; src: string; proof: string; credit: string }[]
  field: number
  small: number
  seam: number
  monochrome: number
  registration: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
