export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  levels: string[]
  unit: string
  seed: number
  composition: number
  gap: number
  minSize: number
  grain: number
  weathering: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
