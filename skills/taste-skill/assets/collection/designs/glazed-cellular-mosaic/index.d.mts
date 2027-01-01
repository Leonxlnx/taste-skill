export interface Options {
  paper: string
  colors: string[]
  pitch: number
  grout: number
  curve: number
  jitter: number
  relax: number
  pool: number
  translucency: number
  fleck: number
  wash: number
  seed: number
  grain: number
  strength: number
  scale: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
