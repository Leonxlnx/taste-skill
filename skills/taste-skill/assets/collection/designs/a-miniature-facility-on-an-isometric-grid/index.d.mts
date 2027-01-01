export interface Options {
  font: string
  paper: string
  colors: string[]
  ink: string
  name: string
  units: { name: string; paint: string; plates: number }[]
  grid: boolean
  gantry: boolean
  rails: boolean
  lettering: boolean
  station: number
  speed: number
  angle: number
  elevation: number
  scale: number
  stroke: number
  grain: number
  seed: number
  extraLift: number
  space: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
