export interface EvidenceOptions {
  /** Transition duration in milliseconds. Defaults to 540. Use zero for immediate changes. */
  duration?: number
}

/** The returned function ends any transition, removes listeners and re-enables both articles once. */
export function mount(root: HTMLElement, options?: EvidenceOptions): () => void
