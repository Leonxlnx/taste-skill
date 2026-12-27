export interface PassageOptions {
  /** Label for an unsaved citation. Defaults to "Save". */
  save?: string
  /** Label for a saved citation. Defaults to "Saved". */
  saved?: string
  /** Receives the saved citation numbers as strings in article order. */
  onChange?: (numbers: string[]) => void
}

/** Cleanup stops motion, removes generated notes and detaches listeners. */
export declare function mount(root: HTMLElement, options?: PassageOptions): () => void
