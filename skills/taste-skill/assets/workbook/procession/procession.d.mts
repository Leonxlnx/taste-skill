export interface ProcessionShow {
  id: string
  lines: readonly [string, string]
  /** A zero-padded 24-hour time such as "19:30". */
  time: string
  stage: string
  paper: string
  ink: string
}

export interface ProcessionOptions {
  /** A nonempty lineup in browsing order, with a unique ID per show. */
  shows: readonly ProcessionShow[]
  festival?: string
  date?: string
  /** ID of the first print to display. Defaults to the first show. */
  startAt?: string
  /** Initially saved show IDs. Defaults to an empty list. */
  initial?: readonly string[]
  /** Receives the saved show IDs sorted by start time. */
  onSave?: (ids: string[]) => void
}

/** Cleanup cancels motion and removes the interface. Remounting replaces the previous instance. */
export declare function mount(root: HTMLElement, options: ProcessionOptions): () => void
