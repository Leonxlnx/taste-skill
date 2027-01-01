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
  items: { name: string; src: string }[]
  width: number
  angle: number
  inset: number
  open: boolean
  scale: number
  gap: number
  caption: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
