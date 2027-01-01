export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  source: string
  alt: string
  title: string
  outputs: { group: string; name: string; width: number; height: number; position: number }[]
  selected: number
  stroke: number
  reach: number
  transition: number
  layout: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
