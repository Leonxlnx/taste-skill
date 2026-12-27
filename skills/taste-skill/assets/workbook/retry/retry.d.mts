export interface SaveRequest {
  id: string
  value: string
  signal: AbortSignal
}

export interface Suggestion {
  value: string
  label: string
}

export type SaveResult =
  | { ok: true, invalid?: never, message?: never, suggestion?: never }
  | { ok?: false, invalid: true, message: string, suggestion?: Suggestion }
  | { ok?: false, invalid?: false, message: string, suggestion?: never }

export interface Options {
  /** Called once per outstanding row. Throw or reject for a retryable failure. */
  save: (request: SaveRequest) => SaveResult | PromiseLike<SaveResult>
}

/** Cleanup aborts outstanding saves, removes listeners and resets the batch. */
export function mount(root: HTMLFormElement, options: Options): () => void
