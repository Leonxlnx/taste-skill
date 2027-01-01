export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  items: { name: string; src: string }[]
  paper: string
  ink: string
  colors: string[]
  pages: string
  size: number
  aspect: number
  thickness: number
  gap: number
  curve: number
  twist: number
  pitch: number
  angle: number
  spines: boolean
  swipeDirection: string
  speed: number
  focus: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
