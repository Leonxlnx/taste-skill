export interface Options {
  items: { name: string; src: string; category: string; scale: number }[]
  label: string
  first: number
  view: string
  rowLabel: string
  globeLabel: string
  font: string
  captionFont: string
  paper: string
  ink: string
  sphere: string
  accent: string
  size: number
  depth: number
  dots: number
  duration: number
  turn: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
