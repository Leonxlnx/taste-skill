export interface Options {
  /** The first two visible characters form the pair. */
  pair: string
  /** Duration of one exchange and return, in milliseconds. */
  duration: number
  motion: boolean
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
