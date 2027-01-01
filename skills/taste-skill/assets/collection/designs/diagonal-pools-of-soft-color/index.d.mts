export interface Options {
  paper: string
  colors: string[]
  angle: number
  lanes: number
  coverage: number
  softness: number
  reach: number
  clearWidth: number
  clearHeight: number
  centerX: number
  centerY: number
  paletteIndex: number
  grain: number
  seed: number
  speed: number
  scale: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
