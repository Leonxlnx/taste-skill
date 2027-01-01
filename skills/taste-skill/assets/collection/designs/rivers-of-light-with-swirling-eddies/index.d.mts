export interface Options {
  paper: string
  colors: string[]
  angle: number
  strands: number
  width: number
  current: number
  eddyX: number
  eddyY: number
  pointerX: number
  pointerY: number
  radius: number
  rotation: number
  flare: number
  grain: number
  speed: number
  seed: number
  scale: number
  follow: boolean
  lag: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
