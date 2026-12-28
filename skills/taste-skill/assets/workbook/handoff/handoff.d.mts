export interface HandoffOptions {
  /** Travel time in milliseconds. Defaults to 760. */
  duration?: number
  /** Called when the destination is selected, before travel finishes. */
  onChange?: (scene: 0 | 1) => void
}

/** Mount both scenes. Cleanup cancels travel and restores their initial state. */
export declare function mount(root: HTMLElement, options?: HandoffOptions): () => void
