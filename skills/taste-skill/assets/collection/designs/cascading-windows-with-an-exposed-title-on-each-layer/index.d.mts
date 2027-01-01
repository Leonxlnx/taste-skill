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
  items: { name: string; src: string }[]
  depth: number
  offset: number
  aspect: number
  height: number
  title: number
  stroke: number
  mono: number
  shadow: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
