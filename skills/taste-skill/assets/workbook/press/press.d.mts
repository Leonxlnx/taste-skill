export interface PressOptions {
  /** Milliseconds between adjacent stops. Defaults to 680. */
  duration?: number
}

/** Cleanup stops motion and restores the range, ink layers and accessibility attributes. */
export declare function mount(root: HTMLElement, options?: PressOptions): () => void
