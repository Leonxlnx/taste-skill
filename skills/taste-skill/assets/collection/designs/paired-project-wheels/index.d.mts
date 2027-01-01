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
  items: { name: string; src: string; mark: string; year: string }[]
  angle: number
  arc: number
  scale: number
  tilt: number
  spacing: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
