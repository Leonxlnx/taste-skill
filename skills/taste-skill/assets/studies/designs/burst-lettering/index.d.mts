export interface Options {
  word: string
  /** Number of points on the moving outline. */
  points: number
  /** Milliseconds per cycle. */
  duration: number
  motion: boolean
  paper: string
  ink: string
  burst: string
  edge: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
