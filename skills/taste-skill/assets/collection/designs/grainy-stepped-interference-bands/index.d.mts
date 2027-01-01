export interface Options {
  paper: string
  colors: string[]
  originX: number
  originY: number
  sideX: number
  sideY: number
  period: number
  steps: number
  stepMix: number
  contrast: number
  pepper: number
  grain: number
  scale: number
  seed: number
  speed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
