export interface Options {
  text: string
  family: string
  weight: number
  /** Width as a percentage of the available space. */
  extent: number
  paper: string
  ink: string
  rule: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
