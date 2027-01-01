export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; year: string; sleeve: string; imprint: string }[]
  arc: number
  spacing: number
  ratio: number
  scale: number
  depth: number
  edgeWear: number
  seed: number
  grain: number
  spotlight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
