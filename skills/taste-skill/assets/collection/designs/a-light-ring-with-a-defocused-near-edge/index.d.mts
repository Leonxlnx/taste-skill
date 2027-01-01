export interface Options {
  paper: string
  colors: string[]
  radius: number
  aspect: number
  centerX: number
  centerY: number
  angle: number
  falloff: number
  near: number
  focus: number
  guard: number
  scale: number
  grain: number
  seed: number
  speed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
