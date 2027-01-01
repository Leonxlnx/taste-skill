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
  items: { name: string; src: string }[]
  ink: string
  speed: number
  spread: number
  oval: number
  grid: number
  phase: number
  patches: { x: number; y: number; width: number; height: number }[]
  controls: boolean
  albumColumns: number
  albumRows: number
  density: number
  wire: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
