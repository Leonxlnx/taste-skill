export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  portrait: string
  sleeve: string
  frontImage: string
  backImage: string
  brand: string
  name: string
  number: string
  group: string
  message: string
  location: string
  note: string
  scale: number
  aspect: number
  lip: number
  angle: number
  swing: number
  speed: number
  reverse: boolean
  friction: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
