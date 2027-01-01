export interface Options {
  paper: string
  colors: string[]
  knots: { x: number; y: number }[]
  width: number
  tension: number
  pressure: number
  bristles: number
  bristleDrift: number
  reverse: boolean
  grain: number
  seed: number
  scale: number
  strength: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
