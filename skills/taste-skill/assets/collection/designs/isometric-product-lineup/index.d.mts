export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  items: { src: string; profile: string; name: string; col: number; row: number; size: number }[]
  paper: string
  ink: string
  colors: string[]
  level: number
  angle: number
  spacing: number
  size: number
  shadows: number
  lift: number
  plinth: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
