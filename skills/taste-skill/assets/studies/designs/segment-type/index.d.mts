export interface Options {
  headline: string
  /** Three weights in top to bottom order, from 100 to 1000. */
  weights: number[]
  labels: string[]
  shuffle: string
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
