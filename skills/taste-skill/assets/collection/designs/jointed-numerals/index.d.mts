export interface Options {
  value: string
  mode: string
  label: string
  target: string
  zone: string
  showSeconds: boolean
  days: string
  hours: string
  minutes: string
  seconds: string
  font: string
  layout: string
  units: boolean
  labelSize: number
  colors: string[]
  paletteOffset: number
  ink: string
  paper: string
  transparent: boolean
  stroke: number
  spacing: number
  seam: number
  bands: number
  margin: number
  grain: number
  seed: number
  duration: number
  entrance: boolean
  zoneError: string
  dateError: string
  valueError: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
