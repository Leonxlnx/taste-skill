export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  items: { name: string; src: string; x: number; y: number; horizon: number; center: number }[]
  paper: string
  ink: string
  colors: string[]
  width: number
  height: number
  openShare: number
  gutter: number
  backgroundShade: number
  closedShade: number
  radius: number
  showType: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
