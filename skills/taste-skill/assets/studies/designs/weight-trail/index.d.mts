export interface Options {
  text: string
  image: string
  alt: string
  paper: string
  ink: string
  focus: string
  /** Radius of the weight change in CSS pixels at the reference size. */
  radius: number
  /** Duration of the replay sweep in milliseconds. */
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
