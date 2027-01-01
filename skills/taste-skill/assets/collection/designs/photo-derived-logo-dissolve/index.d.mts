export interface Options {
  font: string
  image: string
  zoom: number
  focusX: number
  focusY: number
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  fit: string
  brand: string
  mark: string
  weight: number
  tracking: number
  scale: number
  spread: number
  vivid: number
  opacity: number
  veil: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
