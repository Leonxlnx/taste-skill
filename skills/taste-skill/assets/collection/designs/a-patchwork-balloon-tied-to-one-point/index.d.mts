export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  panels: { x: number; y: number; size: number; turn: number; fill: number; pattern: string; ink: number }[]
  speed: number
  wind: number
  lean: number
  stiffness: number
  damping: number
  cord: number
  anchor: number
  tieX: number
  tieY: number
  thread: number
  roundness: number
  scale: number
  grain: number
  seed: number
  markImage: string
  markWidth: number
  markY: number
  waves: number
  orbits: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
