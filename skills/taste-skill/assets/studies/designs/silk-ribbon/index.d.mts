export interface Options {
  lead?: string
  /** Supporting text is hidden in the narrow portrait layout. */
  description?: string
  paper?: string
  ink?: string
  secondary?: string
  tide?: string
  shoal?: string
  surf?: string
  trench?: string
  /** Ambient drift multiplier. */
  speed?: number
  /** Pointer influence on the fold, from 0.2 to 1.8. */
  flex?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
