export interface Options {
  title: string
  artist: string
  work: string
  note: string
  image: string
  alt: string
  paper: string
  ink: string
  /** Duration of one click-through replay in milliseconds. */
  duration: number
  /** Scroll travel as a percentage of the container height. */
  distance: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
