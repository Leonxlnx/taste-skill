export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  metrics: { name: string; value: string }[]
  members: { name: string; src: string; group: number; x: number; y: number }[]
  tileGap: number
  cornerRadius: number
  railSpacing: number
  density: number
  columns: number
  emphasis: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
