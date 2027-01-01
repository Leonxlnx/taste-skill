export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  layers: string[]
  sensors: { x: number; y: number; count: number }[]
  focus: number
  turn: number
  angle: number
  offset: number
  softness: number
  grid: number
  grain: number
  seed: number
  geoJSON: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
