export interface Options {
  title: string
  letter: string
  caption: string
  paragraphs: string[]
  /** Milliseconds per rise and release. */
  duration: number
  motion: boolean
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
