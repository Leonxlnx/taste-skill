export interface Options {
  paper: string
  colors: string[]
  centerX: number
  centerY: number
  radius: number
  ratio: number
  angle: number
  sharpness: number
  eddies: number
  frequency: number
  seed: number
  scale: number
  grain: number
  speed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
