export interface Options {
  font: string
  captionFont: string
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
  place: string
  number: string
  edition: string
  perforations: number
  scale: number
  angle: number
  speed: number
  seed: number
  grain: number
  left: number
  top: number
  route: { x: number; y: number }[]
  stampRatio: number
  weight: number
  copyWeight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
