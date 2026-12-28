export interface Options {
  lead: string
  /** Preserve whitespace in these fragments. Each exact match becomes an expandable phrase. */
  sentence: string[]
  /** Replacement fragments can themselves match another phrase. */
  expansions: { from: string; to: string[] }[]
  duration: number
  paper: string
  ink: string
  highlight: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
