export interface Options {
  opening: string
  /** Short headline, up to 14 letters. */
  word: string
  closing: string
  reset: string
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
