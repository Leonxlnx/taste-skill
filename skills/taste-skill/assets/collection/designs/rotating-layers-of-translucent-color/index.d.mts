export interface Options {
  paper: string
  colors: string[]
  planes: number
  angle: number
  step: number
  opening: number
  pivotX: number
  pivotY: number
  aspect: number
  transmission: number
  grain: number
  seed: number
  scale: number
  strength: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
