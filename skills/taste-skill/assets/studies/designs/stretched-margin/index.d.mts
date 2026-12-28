export interface Options {
  text: string
  /** Amount of extra vertical stretch near the upper and lower edges, from 0 to 5. */
  stretch: number
  paper: string
  ink: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
