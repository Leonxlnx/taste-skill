export interface Options {
  lead: string
  words: string[]
  tail: string
  lines: string[]
  ground: string
  paper: string
  ink: string
  accent: string
  /** Milliseconds between automatic changes. */
  period: number
  /** Milliseconds for each vertical turnover. */
  travel: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
