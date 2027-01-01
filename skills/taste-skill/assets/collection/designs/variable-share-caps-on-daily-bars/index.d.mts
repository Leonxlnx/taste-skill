export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  periods: { name: string; total: number; known: boolean }[]
  rates: { name: string; percent: number }[]
  active: number
  angle: number
  capPitch: number
  barWidth: number
  unit: string
  precision: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
