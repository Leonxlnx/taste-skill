export interface Options {
  /** Preset width in pixels. Defaults to the pressed preset or the widest fit. */
  initial?: number
  /** Transition time in milliseconds. Defaults to 480. */
  duration?: number
  /** Receives the selected preset width, before any shrinking to fit. */
  onChange?: (width: number) => void
}

/** Cleanup restores the width, button states and optional readout. */
export function mount(root: HTMLElement, options?: Options): () => void
