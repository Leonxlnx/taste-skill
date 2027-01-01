export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  periods: { name: string; readings: string; records: string; classes: string }[]
  categories: string[]
  unit: string
  focus: number
  radius: number
  divisions: number
  ceiling: number
  spacing: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
