export interface Options {
  label: string
  overviewLabel: string
  previousLabel: string
  nextLabel: string
  unavailable: string
  font: string
  captionFont: string
  first: number
  opened: boolean
  wrap: boolean
  showCredit: boolean
  fit: string
  paper: string
  ink: string
  accent: string
  gutter: number
  margin: number
  duration: number
  swipe: number
  items: { src: string; name: string; credit: string; alt: string; focusX: number; focusY: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
