export interface Options {
  jobs?: readonly [string, string, string, string]
  /** Two or more distinct nonnegative safe integers. The first sets the opening run. */
  limits?: readonly [number, number, ...number[]]
  /** Nonnegative safe integer compared with the limit. */
  value?: number
  unit?: string
  source?: string
  subject?: string
  label?: string
}

/** Cleanup cancels an active run and removes the panel. */
export function mount(root: HTMLElement, options?: Options): () => void
