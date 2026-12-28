export type BranchIndex = 0 | 1
/** Render synchronously. The signal is aborted on cleanup or remount. */
export type BranchRenderer = (value: string, panel: HTMLElement, signal: AbortSignal) => void

export interface BranchesOptions {
  run: readonly [original: BranchRenderer, fork: BranchRenderer]
  /** Defaults to the original branch (0). */
  selected?: BranchIndex
  /** Called when a branch is chosen. Closing without choosing skips this callback. */
  onChoose?: (index: BranchIndex, panel: HTMLElement, value: string) => void
}

/** The returned function aborts listeners and restores control attributes once. */
export function mount(root: HTMLElement, options: BranchesOptions): () => void
