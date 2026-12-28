export interface Options {
  headline: string
  body: string
  paper: string
  ink: string
  accent: string
  pairs: { display: string; body: string; weight: number; italic: boolean; upper: boolean }[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
