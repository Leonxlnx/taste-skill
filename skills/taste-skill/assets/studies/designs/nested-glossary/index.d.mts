export interface Options {
  /** Terms to show in the outer list. */
  index: string[]
  /** A related term inserts a nested definition. Leave it empty for a terminal entry. */
  entries: { term: string; before: string; related: string; after: string; image: string; alt: string }[]
  duration: number
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
