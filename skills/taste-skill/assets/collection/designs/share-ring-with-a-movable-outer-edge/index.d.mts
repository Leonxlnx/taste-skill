export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  unit: string
  category: string
  angle: number
  reach: number
  hole: number
  spacing: number
  active: number
  places: { name: string; measure: number }[]
  precision: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
