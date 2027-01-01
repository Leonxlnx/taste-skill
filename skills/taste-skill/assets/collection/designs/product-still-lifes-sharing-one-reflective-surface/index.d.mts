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
  items: { name: string; src: string; profile: string; companion: { name: string; src: string; profile: string }; ratio: number; offset: number }[]
  horizon: number
  mirror: number
  size: number
  light: number
  depth: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
