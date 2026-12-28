export interface Options {
  headline: string[]
  paragraphs: string[]
  paper: string
  ink: string
  /** Duration of one run, in milliseconds. */
  duration: number
  /** Disable automatic motion and show the final composition. */
  motion: boolean
}

export declare function mount(root: HTMLElement, options: Options): () => void
