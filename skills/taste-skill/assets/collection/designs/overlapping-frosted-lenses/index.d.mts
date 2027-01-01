export interface Options {
  paper: string
  colors: string[]
  count: number
  focus: number
  angle: number
  radius: number
  spacing: number
  strip: number
  softness: number
  refraction: number
  grain: number
  seed: number
  speed: number
  scale: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
