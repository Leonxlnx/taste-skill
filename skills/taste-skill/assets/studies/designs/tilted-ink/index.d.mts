export interface Options {
  lines: string[]
  image: string
  alt: string
  paper: string
  ink: string
  reverse: string
  /** Maximum tilt in degrees. */
  tilt: number
  /** Time in milliseconds for the poster to follow the pointer. */
  response: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
