export interface Options {
  font: string
  paper: string
  colors: string[]
  ink: string
  lightInk: string
  metrics: { amount: string; note: string; size: number }[]
  gravity: number
  depth: number
  bounce: number
  tilt: number
  scale: number
  seed: number
  settleOnLoad: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
