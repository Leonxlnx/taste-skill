export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  groups: { name: string; maximum: number; count: number; shape: string }[]
  links: { from: number; to: number }[]
  columns: number
  marker: number
  padding: number
  cornerRadius: number
  stroke: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
