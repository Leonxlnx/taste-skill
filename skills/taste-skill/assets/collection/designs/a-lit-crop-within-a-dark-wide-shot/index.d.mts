export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  colors: string[]
  ink: string
  items: { name: string; src: string; x: number; y: number }[]
  size: number
  aspect: number
  darkness: number
  follow: number
  captionSize: number
  shadow: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
