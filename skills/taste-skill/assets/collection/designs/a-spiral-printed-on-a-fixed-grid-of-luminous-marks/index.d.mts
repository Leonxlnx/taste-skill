export interface Options {
  paper: string
  colors: string[]
  arms: number
  pitch: number
  opening: number
  spacing: number
  centerX: number
  centerY: number
  falloff: number
  phase: number
  disturbance: number
  sparkle: number
  crosses: boolean
  interactive: boolean
  seed: number
  scale: number
  strength: number
  speed: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
