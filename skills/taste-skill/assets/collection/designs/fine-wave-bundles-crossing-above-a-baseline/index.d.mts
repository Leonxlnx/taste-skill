export interface Options {
  paper: string
  colors: string[]
  bundles: { start: number; first: number; second: number; end: number; leftWidth: number; rightWidth: number; focus: number }[]
  strands: number
  weight: number
  bloom: number
  baseline: number
  fray: number
  seed: number
  scale: number
  strength: number
  speed: number
  grain: number
  flatness: number
  joinY: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
