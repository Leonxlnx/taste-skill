export interface Options {
  before: string
  after: string
  title: string
  overline: string
  note: string
  paper: string
  ink: string
  mark: string
  /** Duration of one click-through replay in milliseconds. */
  duration: number
  /** Scroll travel as a percentage of the container height. */
  distance: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
