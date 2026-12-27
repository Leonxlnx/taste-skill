export interface FolioOptions {
  /** Transition duration in milliseconds. Defaults to 760. Use zero for immediate changes. */
  duration?: number
}

/** The returned function cancels transitions, restores the open scene and removes listeners once. */
export function mount(root: HTMLElement, options?: FolioOptions): () => void
