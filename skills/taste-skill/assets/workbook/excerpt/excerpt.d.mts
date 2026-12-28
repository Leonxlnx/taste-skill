export interface ExcerptOptions {
  /** Position in the reader, clamped from 0 (top) to 1 (bottom). Defaults to 0.38. */
  align?: number
}

/** The returned function stops travel and restores the original button and status state once. */
export function mount(root: HTMLElement, options?: ExcerptOptions): () => void
