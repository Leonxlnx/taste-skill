export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  src: string
  stats: { value: string; label: string; shift: number }[]
  veil: number
  spacing: number
  halftone: number
  weight: number
  shade: number
  offset: number
  monochrome: boolean
  focalX: number
  focalY: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
