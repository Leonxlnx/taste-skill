export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  title: string
  suffix: string
  parts: { name: string; amount: number }[]
  other: number
  otherLabel: string
  scaleDivisions: number
  precision: number
  split: number
  inset: number
  entry: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
