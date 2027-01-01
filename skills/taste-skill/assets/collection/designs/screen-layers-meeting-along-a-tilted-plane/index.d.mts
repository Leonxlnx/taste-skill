export interface Options {
  font: string
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  backImage: string
  maskImage: string
  title: string
  weight: number
  aspect: number
  separation: number
  angle: number
  tilt: number
  twist: number
  light: number
  speed: number
  scale: number
  inset: number
  focusX: number
  focusY: number
  grain: number
  seed: number
  composition: string
  markImage: string
  presenter: string
  subject: string
  date: string
  time: string
  venue: string
  note: string
  tintPhoto: boolean
  texture: number
  contrast: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
