export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  samples: string
  ceiling: number
  bucket: number
  quantum: number
  unit: string
  leftLabel: string
  rightLabel: string
  period: number
  unitCost: number
  view: string
  currency: string
  patternPitch: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
