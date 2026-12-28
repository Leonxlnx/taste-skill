export interface Options {
  /** Set to false to skip animation even when reduced motion is off. */
  motion?: boolean
}

/** Cleanup revokes the download URL and restores the original children. */
export function mount(root: HTMLElement, options?: Options): () => void
