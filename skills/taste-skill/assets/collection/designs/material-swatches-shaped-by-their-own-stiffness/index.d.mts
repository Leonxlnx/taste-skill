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
  items: { name: string; src: string; textureImage: string; height: number; gloss: number; stiffness: number; tone: string; strength: number; repeat: number }[]
  view: number
  angle: number
  grain: number
  scale: number
  lift: number
  shadow: number
  size: number
  showType: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
