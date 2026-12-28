/** Set the same local preview model a visitor edits. Do not pass an action handler. */
export interface LiveResultOptions<T> {
  before: T
  change: T
  result: T
  show: (value: T) => void
  /** Visible time before the change, in milliseconds. Defaults to 960. */
  readMs?: number
  /** Visible time between the change and result. Defaults to 1340. */
  inspectMs?: number
}

export interface LiveResult {
  /** Yield the current preview to external controls without resetting it. */
  stop(): void
  /** Restore the original preview without playing. */
  reset(): void
  /** Restore and play once if motion is allowed. */
  replay(): void
  /** Tear down all work permanently. */
  dispose(): void
}

export function liveResult<T>(root: Element, options: LiveResultOptions<T>): LiveResult
