export interface Options {
  paper: string
  colors: string[]
  progress: number
  angle: number
  stars: number
  veil: number
  gradient: number
  grain: number
  seed: number
  speed: number
  scale: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
