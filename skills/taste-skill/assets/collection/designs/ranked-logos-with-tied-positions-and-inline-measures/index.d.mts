export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; amount: number }[]
  measure: string
  denominator: number
  unit: string
  precision: number
  policy: string
  maxRows: number
  showName: boolean
  height: number
  curve: number
  focus: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
