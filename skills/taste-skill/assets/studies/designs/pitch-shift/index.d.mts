export interface Options {
  lines: string[]
  labels: string[]
  passage: string
  /** Duration of one complete spacing cycle in milliseconds. */
  duration: number
  motion: boolean
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
