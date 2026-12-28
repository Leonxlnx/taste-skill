export interface EmphasisOptions {
  /** Zero-based. Defaults to the checked word, then to the first word. */
  index?: number
  /** Runs when the emphasized word changes, including while dragging. */
  onChange?: (index: number, word: HTMLButtonElement) => void
}

export interface EmphasisControl {
  readonly index: number
  select(index: number, settings?: { focus?: boolean, immediate?: boolean }): void
  refresh(): void
  destroy(): void
}

export function emphasis(root: HTMLElement, options?: EmphasisOptions): EmphasisControl
