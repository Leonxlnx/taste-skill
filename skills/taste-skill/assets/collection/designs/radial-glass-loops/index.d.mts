export interface Options {
  paper: string
  colors: string[]
  count: number
  tilt: number
  angle: number
  openingX: number
  openingY: number
  reach: number
  bevel: number
  reflection: number
  grain: number
  scale: number
  seed: number
  speed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
