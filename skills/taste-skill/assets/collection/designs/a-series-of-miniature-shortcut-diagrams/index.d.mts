export interface Options {
  font: string
  fontWeight: number
  paper: string
  label: string
  ink: string
  colors: string[]
  angle: number
  slant: number
  tilt: number
  depth: number
  radius: number
  zoom: number
  stroke: number
  gap: number
  initial: number
  speed: number
  items: { key: string; name: string; symbol: string; src: string }[]
  rows: { keys: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
