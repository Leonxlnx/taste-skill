export interface Options {
  /** Travel time in milliseconds. Defaults to 480. */
  duration?: number
  /** The open disclosure, or null when the lineup returns. */
  onChange?: (show: HTMLDetailsElement | null) => void
}

/** Cleanup cancels motion and restores the original open and inert states. */
export function mount(root: HTMLElement, options?: Options): () => void
