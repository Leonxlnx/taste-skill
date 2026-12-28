export interface CompareOptions {
  /** Initial horizontal and vertical fractions, each defaulting to 0.5. */
  x?: number
  y?: number
  /** Open on the edited version by default. */
  edited?: boolean
  /** Positive magnifications. Defaults to [2, 4, 8]. */
  levels?: readonly number[]
  /** Falls back to the first level if omitted or absent from levels. */
  zoom?: number
  labels?: readonly [source: string, edited: string]
  versionLabel?: string
  zoomLabel?: string
  moveLabel?: string
  swapLabel?: string
}

/** Mount over two aligned images or SVGs. Cleanup restores the original nodes once. */
export function mount(root: HTMLElement, options?: CompareOptions): () => void
