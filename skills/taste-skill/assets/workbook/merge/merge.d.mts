export interface MergeOptions {
  title?: string
  /** Names in the same order as the two paths in each stage. */
  authors?: readonly [string, string]
  logo?: SVGElement
  /** Defaults to the SVG inside the host's template. */
  map?: SVGSVGElement
  /** A fresh, possibly sparse array. Unresolved stages have no entry. */
  onChange?: (choices: (0 | 1 | undefined)[]) => void
}

/** Cleanup disconnects observation and removes the mounted interface. */
export declare function mount(root: HTMLElement, options?: MergeOptions): () => void
