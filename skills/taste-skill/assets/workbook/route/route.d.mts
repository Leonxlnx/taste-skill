export interface Options {
  /** Set to true to use the page fragment and browser history. */
  history?: boolean
}

/** Cleanup restores page and back button visibility and the links’ aria-current values. */
export function mount(root: HTMLElement, options?: Options): () => void
