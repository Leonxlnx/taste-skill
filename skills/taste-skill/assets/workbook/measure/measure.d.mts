export interface MeasureOptions {
  /** Original spacing in pixels. Defaults to 16. */
  gap?: number
  /** Proposed spacing in pixels. Defaults to the original gap. */
  proposal?: number
  saved?: boolean
  /** Receives the saved gap as a whole number from 0 to 128. */
  onSave?: (pixels: number) => void
}

/** Cleanup removes the controls and restores the grid's original gap. */
export declare function mount(root: HTMLElement, options?: MeasureOptions): () => void
