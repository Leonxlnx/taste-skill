export interface Options {
  paper: string
  colors: string[]
  turns: number
  count: number
  weight: number
  width: number
  perspective: number
  elevation: number
  angle: number
  waist: number
  axis: number
  highlight: number
  grain: number
  seed: number
  scale: number
  strength: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
