export interface Options {
  /** Four words per arrangement, ordered down the left then down the right. The three split positions are percentages. */
  frames: { words: string[]; divide: number; left: number; right: number }[]
  paper: string
  panes: string[]
  inks: string[]
  /** Milliseconds per arrangement including the hold. */
  period: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
