export interface ReplayEvent {
  /** Time in seconds. Use increasing times starting at zero. */
  at: number
  label: string
  /** Optional result text, also stored in data-result. */
  result?: string
}

export interface Options {
  /** Positive length in seconds. All events must precede the end. */
  duration: number
  events: readonly ReplayEvent[]
  /** Starting position in seconds when there is no time fragment. Defaults to zero. */
  start?: number
  frame?: (seconds: number, eventIndex: number, reducedMotion: boolean) => void
}

/** Cleanup stops playback, closes sharing and empties the event list and timeline. */
export function mount(root: HTMLElement, options: Options): () => void
