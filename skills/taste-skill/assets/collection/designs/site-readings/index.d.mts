export interface Options {
  items: { name: string; x: number; y: number; values: number[] }[]
  times: string[]
  unit: string
  label: string
  history: string
  locations: string
  empty: string
  missing: string
  first: number
  time: number
  image: string
  elevationImage: string
  low: number
  high: number
  precision: number
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  relief: number
  tilt: number
  lines: number
  stem: number
  contrast: number
  power: number
  drag: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
