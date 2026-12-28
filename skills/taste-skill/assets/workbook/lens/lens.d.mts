export interface LensOptions {
  /** Initial magnification, defaulting to 3 and clamped between 2 and maxZoom. */
  zoom?: number
  /** Maximum magnification, defaulting to 8 and clamped to 2 through 16. */
  maxZoom?: number
}

/** Cleanup cancels motion, releases the pointer and restores the whole work. */
export declare function mount(root: HTMLElement, options?: LensOptions): () => void
