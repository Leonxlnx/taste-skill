export interface Options {
  lines: string[]
  /** Exact words, including punctuation, to bring forward. */
  emphasis: string[]
  paper: string
  ink: string
  accent: string
  /** Duration of one run, in milliseconds. */
  duration: number
  /** Disable automatic motion and show the final composition. */
  motion: boolean
}

export declare function mount(root: HTMLElement, options: Options): () => void
