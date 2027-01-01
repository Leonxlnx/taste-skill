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
  items: { name: string; src: string; backImage: string }[]
  spread: number
  portrait: number
  portraitRatio: number
  thread: number
  pixelSize: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
