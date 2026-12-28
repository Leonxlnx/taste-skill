export interface Options {
  title: string
  intro: string
  /** Each note follows the opening text of its passage. */
  passages: { before: string; after: string; note: string; image: string; alt: string }[]
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
