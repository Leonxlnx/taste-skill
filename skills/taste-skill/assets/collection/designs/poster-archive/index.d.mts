export interface Options {
  label: string
  indexLabel: string
  returnLabel: string
  previousLabel: string
  nextLabel: string
  enlargeLabel: string
  shrinkLabel: string
  unavailable: string
  font: string
  captionFont: string
  paper: string
  ink: string
  accent: string
  items: { name: string; title: string; credit: string; alt: string; src: string; focusX: number; focusY: number }[]
  first: number
  wrap: boolean
  showCredit: boolean
  serials: boolean
  fit: string
  columns: number
  rows: number
  angle: number
  pitch: number
  depth: number
  scale: number
  fade: number
  weight: number
  swipe: number
  duration: number
  zoom: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
