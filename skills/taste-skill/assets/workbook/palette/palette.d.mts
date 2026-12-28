/** Apply one command synchronously and return its undo function. */
export type PaletteAction = (passage: HTMLElement) => () => void

export interface PaletteOptions {
  /** Open the palette on mount. Defaults to false. */
  open?: boolean
  /** Supply an action for each data-command in the panel. */
  actions: Record<string, PaletteAction>
}

/** Cleanup closes the panel and detaches listeners, preserving document edits. */
export declare function mount(root: HTMLElement, options: PaletteOptions): () => void
