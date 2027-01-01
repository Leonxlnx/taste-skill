export interface Options {
  font: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  opened: boolean
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; detail: { src: string; x: number; y: number; size: number }; height: number }[]
  columns: number
  gutter: number
  rounding: number
  zoom: number
  cue: boolean
  stroke: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
