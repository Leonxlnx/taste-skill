export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  fraction: number
  image: string
  title: string
  mode: string
  reverse: boolean
  direction: string
  grainSize: number
  diffusion: number
  seed: number
  precision: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
