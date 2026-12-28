export interface Options {
  lines: string[]
  /** Upper and lower corner print details. */
  plates: string[]
  paper: string
  ink: string
  /** Duration of one click-through replay in milliseconds. */
  duration: number
  /** Scroll travel as a percentage of the container height. */
  distance: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
