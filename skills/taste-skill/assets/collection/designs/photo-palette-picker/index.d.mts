export interface Options {
  items: { name: string; src: string }[]
  swatches: number
  order: string
  first: number
  photoFit: string
  cropX: number
  cropY: number
  edge: number
  paper: string
  ink: string
  font: string
  captionFont: string
  copyLabel: string
  fontWeight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
