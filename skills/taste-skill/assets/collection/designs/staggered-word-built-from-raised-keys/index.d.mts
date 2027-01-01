export interface Options {
  font: string
  label: string
  rows: { text: string; shift: number; rise: number }[]
  paper: string
  ink: string
  grid: string
  colors: string[]
  keys: { angle: number; lift: number; channel: number; image: string }[]
  sequence: number[]
  start: number
  weight: number
  letterSize: number
  pitch: number
  rowPitch: number
  shear: number
  foreshorten: number
  depth: number
  cast: number
  cornerRadius: number
  stroke: number
  margin: number
  gridPitch: number
  gridOpacity: number
  pointerImage: string
  pointerInk: string
  pointerScale: number
  press: number
  interval: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
