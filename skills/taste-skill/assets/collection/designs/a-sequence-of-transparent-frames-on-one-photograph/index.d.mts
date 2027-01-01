export interface Options {
  font: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  heroImage: string
  items: { name: string; src: string; x: number; y: number; width: number }[]
  aspect: number
  blur: number
  tint: number
  haze: number
  stroke: number
  reveal: number
  marks: boolean
  hover: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
