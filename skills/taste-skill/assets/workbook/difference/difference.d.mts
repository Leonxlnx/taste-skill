/** Integer layout coordinates and dimensions in pixels. */
export interface DifferenceRect {
  x: number
  y: number
  w: number
  h: number
}

export interface DifferenceReview {
  label: string
  /** Repeating a decision clears it. */
  decision: 'accepted' | 'flagged' | null
  base: DifferenceRect
  head: DifferenceRect
}

export interface DifferenceOptions {
  /** Equally sized HTML snapshots with matching data-watch children. */
  base: HTMLElement
  head: HTMLElement
  name?: string
  description?: string
  onReview?: (review: DifferenceReview) => void
}

/** The returned function disconnects the observer and removes the review once. */
export function mount(root: HTMLElement, options: DifferenceOptions): () => void
