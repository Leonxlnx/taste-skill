export interface ContextFile {
  name: string
  /** One nonempty, single-line TSV value per choice, in choice order. */
  values: readonly string[]
  before?: string
  after?: string
  included?: boolean
  /** Blank width in em. Defaults to 3. */
  width?: number
}

export interface ContextChange {
  choice: string
  bytes: number
  /** Included file names mapped to their current TSV content. */
  context: Map<string, string>
}

export interface ContextOptions {
  title?: string
  choices?: readonly string[]
  files?: readonly ContextFile[]
  /** Positive integer budget in UTF-8 bytes. Defaults to 192. */
  limit?: number
  /** Runs after a change. Initial rendering does not trigger a notification. */
  onChange?: (change: ContextChange) => void
}

/** The returned function closes the editor and removes the brief once. */
export function mount(root: HTMLElement, options?: ContextOptions): () => void
