export interface Options {
  label: string
  previousLabel: string
  nextLabel: string
  font: string
  accentFont: string
  captionFont: string
  paper: string
  ink: string
  accent: string
  items: { subject: string; author: string; quote: string; src: string; alt: string; credit: string; captionImage: string; focusX: number; focusY: number }[]
  first: number
  wrap: boolean
  showPhotos: boolean
  quoteMarks: boolean
  showCredit: boolean
  perSide: number
  letters: number
  weight: number
  leading: number
  size: number
  slant: number
  gap: number
  clearance: number
  seed: number
  duration: number
  swipe: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
