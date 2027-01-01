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
  items: { name: string; src: string; backImage: string; caption: string; author: string }[]
  aspect: number
  depth: number
  size: number
  angle: number
  pitch: number
  roll: number
  spin: number
  speed: number
  grain: number
  seed: number
  trim: number
  shade: number
  showType: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
