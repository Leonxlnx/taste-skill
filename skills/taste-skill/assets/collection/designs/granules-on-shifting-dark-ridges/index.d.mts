export interface Options {
  paper: string
  colors: string[]
  pitch: number
  angle: number
  warp: number
  density: number
  grainSize: number
  roughness: number
  light: number
  grain: number
  speed: number
  seed: number
  scale: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
