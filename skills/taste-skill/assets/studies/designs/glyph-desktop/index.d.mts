export interface Options {
  /** One draggable item is made for each non-space character. */
  letters: string
  families: string[]
  paper: string
  ink: string
  colors: string[]
  /** Initial scale in percent. */
  size: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
