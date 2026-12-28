export interface Options {
  family: string
  paper: string
  ink: string
  accent: string
  lines: { text: string; weight: number; italic: boolean }[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
