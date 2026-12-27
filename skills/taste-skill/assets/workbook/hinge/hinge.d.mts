export interface HingeOptions {
  /** Locale or preference list passed to Intl.NumberFormat. */
  locale?: Intl.LocalesArgument
}

/** Cleanup removes the drawing, listeners and animation. Input values are retained. */
export declare function mount(root: HTMLElement, options?: HingeOptions): () => void
