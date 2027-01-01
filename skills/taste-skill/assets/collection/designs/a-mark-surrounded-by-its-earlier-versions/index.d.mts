export interface Options {
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  heroImage: string
  items: { name: string; src: string; x: number; y: number; size: number; angle: number; note: string }[]
  size: number
  arrows: number
  weight: number
  width: number
  arc: number
  ruling: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
