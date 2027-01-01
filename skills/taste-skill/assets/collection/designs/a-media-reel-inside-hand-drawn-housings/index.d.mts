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
  items: { name: string; src: string; knobs: number; aerial: boolean }[]
  gutter: number
  size: number
  aspect: number
  jitter: number
  angle: number
  stroke: number
  cord: boolean
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
