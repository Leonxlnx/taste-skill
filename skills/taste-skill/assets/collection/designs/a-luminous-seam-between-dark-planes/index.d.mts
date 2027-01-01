export interface Options {
  paper: string
  colors: string[]
  seams: { height: number; reach: number; hotEnd: number }[]
  angle: number
  sharpness: number
  spread: number
  scale: number
  strength: number
  speed: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
