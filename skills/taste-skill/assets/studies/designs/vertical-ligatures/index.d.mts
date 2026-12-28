export interface Options {
  lines: string[]
  /** Each pair selects letters on adjacent lines. The first letter is 0. */
  links: number[][]
  labels: string[]
  joined: boolean
  /** Duration of one alignment change in milliseconds. */
  duration: number
  image: string
  alt: string
  paper: string
  ink: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
