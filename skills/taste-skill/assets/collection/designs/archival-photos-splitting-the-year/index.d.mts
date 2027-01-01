export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  items: { name: string; src: string; backImage: string; x: number; y: number }[]
  paper: string
  ink: string
  colors: string[]
  front: number
  back: number
  size: number
  weight: number
  desaturate: number
  depth: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
