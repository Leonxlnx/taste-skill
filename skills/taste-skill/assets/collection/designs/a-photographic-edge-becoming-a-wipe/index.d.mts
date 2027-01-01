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
  title: string
  caption: string
  weight: number
  maskImage: string
  separation: string
  threshold: number
  softness: number
  horizon: number
  invert: boolean
  mirror: string
  reverse: boolean
  grain: number
  seed: number
  speed: number
  altitude: number
  drift: number
  divide: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
