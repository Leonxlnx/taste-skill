export interface Options {
  /** One label and color for weight, width and slant, respectively. */
  labels: string[]
  colors: string[]
  paper: string
  /** Duration of each sweep in milliseconds. */
  period: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
