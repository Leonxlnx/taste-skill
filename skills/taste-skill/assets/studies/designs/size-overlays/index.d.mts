export interface Options {
  title: string
  lead: string
  prompt: string
  /** Short-edge lengths. The middle control uses the median sample. */
  sizes: number[]
  unit: string
  /** Width divided by height for each print. */
  formats: { name: string; ratio: number }[]
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
