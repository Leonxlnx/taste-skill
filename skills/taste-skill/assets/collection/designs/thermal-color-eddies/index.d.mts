export interface Options {
  paper: string
  colors: string[]
  centerX: number
  centerY: number
  angle: number
  stretch: number
  curl: number
  band: number
  grain: number
  scale: number
  speed: number
  seed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
