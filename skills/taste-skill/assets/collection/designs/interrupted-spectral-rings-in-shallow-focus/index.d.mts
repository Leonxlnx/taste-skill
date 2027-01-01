export interface Options {
  paper: string
  colors: string[]
  count: number
  radius: number
  depth: number
  aspect: number
  focus: number
  falloff: number
  split: number
  interrupt: number
  centerX: number
  centerY: number
  angle: number
  phase: number
  grain: number
  scale: number
  speed: number
  seed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
