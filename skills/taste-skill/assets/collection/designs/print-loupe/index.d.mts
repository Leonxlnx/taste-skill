export interface Options {
  image: string
  proofImage: string
  label: string
  errorLabel: string
  fit: string
  focusX: number
  focusY: number
  pointerX: number
  pointerY: number
  split: number
  magnification: number
  size: number
  angle: number
  frequency: number
  gain: number
  black: number
  paper: string
  stock: string
  colors: string[]
  frame: string
  accent: string
  outline: number
  font: string
  badge: boolean
  follow: boolean
  lag: number
  proofError: string
  dots: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
