export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  rows: { name: string; parent: number; count: number }[]
  rootName: string
  unit: string
  gap: number
  hole: number
  levels: number
  angle: number
  duration: number
  lighten: number
  showCount: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
