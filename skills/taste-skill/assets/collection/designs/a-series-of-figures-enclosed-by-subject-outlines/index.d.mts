export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  items: { src: string; value: string; label: string; shape: string; center: number; span: number }[]
  veil: number
  weight: number
  size: number
  gap: number
  caption: boolean
  figure: number
  corner: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
