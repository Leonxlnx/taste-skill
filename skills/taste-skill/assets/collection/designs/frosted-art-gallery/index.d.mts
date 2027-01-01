export interface Options {
  label: string
  first: number
  wrap: boolean
  items: { name: string; sub: string; text: string; src: string; alt: string; focusX: number; focusY: number }[]
  openLabel: string
  backLabel: string
  previousLabel: string
  nextLabel: string
  fit: string
  word: string
  font: string
  captionFont: string
  paper: string
  ink: string
  tint: string
  wash: number
  opacity: number
  blur: number
  weight: number
  scale: number
  spread: number
  turn: number
  corner: number
  swipe: number
  duration: number
  magnification: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
