export interface Options {
  center: string
  /** Short lines in order from the center to the rim. */
  phrases: string[]
  colors: string[]
  /** Milliseconds per cycle of the outer ring. */
  duration: number
  motion: boolean
  paper: string
  ink: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
