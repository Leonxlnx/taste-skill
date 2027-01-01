export interface Options {
  copySpace: string
  reserve: number
  copySpan: number
  paper: string
  wire: string
  gleam: string
  dust: string
  tips: string
  weight: number
  depth: number
  scale: number
  angle: number
  view: number
  clouds: number
  density: number
  grainSize: number
  seed: number
  speed: number
  reverse: boolean
  interactive: boolean
  label: string
  points: { x: number; y: number; z: number }[]
  pose: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
