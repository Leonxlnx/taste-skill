export interface EditionOptions {
  /** Selected ink names in document order on mount and after each committed change. */
  onChange?: (inks: [string] | [string, string]) => void
}

/** The returned function aborts listeners, releases the drag and restores the original tab states once. */
export function mount(root: HTMLElement, options?: EditionOptions): () => void
