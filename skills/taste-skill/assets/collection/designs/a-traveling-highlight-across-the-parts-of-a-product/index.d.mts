export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  title: string
  weight: number
  items: { src: string; name: string; detail: string; x: number; y: number }[]
  selected: number
  width: number
  scale: number
  y: number
  light: number
  duration: number
  aspect: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
