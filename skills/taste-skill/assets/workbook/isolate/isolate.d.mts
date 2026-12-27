export interface IsolateOptions {
  /** A data-isolate-pick key. An empty string selects the overview. */
  initial?: string
  /** Called after selection changes, excluding initial setup. */
  onChange?: (key: string) => void
}

/** Cleanup restores the original attributes. Remounting cleans up first. */
export declare function mount(root: HTMLElement, options?: IsolateOptions): () => void
