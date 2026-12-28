export interface Options {
  title: string
  caption: string
  image: string
  ink: string
  shade: string
  /** Peak blur at the traveling edge, in pixels. */
  blur: number
  /** Duration of one run, in milliseconds. */
  duration: number
  /** Disable automatic motion and show the final composition. */
  motion: boolean
}

export declare function mount(root: HTMLElement, options: Options): () => void
