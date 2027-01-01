export interface Options {
  font: string
  paper: string
  colors: string[]
  ink: string
  values: { name: string; amount: number }[]
  unit: string
  precision: number
  radius: number
  blend: string
  entry: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
