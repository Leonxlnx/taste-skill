export interface Options {
  font: string
  captionFont: string
  paper: string
  colors: string[]
  ink: string
  unit: string
  samples: { label: string; low: number; start: number; end: number; high: number }[]
  active: number
  bodyWidth: number
  stemWidth: number
  reflection: number
  caption: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
