export interface Options {
  items: { name: string; unit: string; mode: number; reading: number; min: number; max: number; missing: boolean }[]
  paper: string
  colors: string[]
  columns: number
  spacing: number
  radius: number
  selected: number
  speed: number
  seed: number
  history: { value: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
