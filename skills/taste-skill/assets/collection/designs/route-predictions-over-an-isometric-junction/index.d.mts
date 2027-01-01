export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  mode: string
  exits: string
  paths: { name: string; turn: string }[]
  vehicles: { x: number; y: number; length: number; height: number; facing: string }[]
  first: number
  angle: number
  pitch: number
  lane: number
  zoom: number
  speed: number
  seed: number
  density: number
  showSignal: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
