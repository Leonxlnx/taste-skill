export interface Options {
  image: string
  zoom: number
  focusX: number
  focusY: number
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  backImage: string
  rearX: number
  rearY: number
  rearZoom: number
  paper: string
  ink: string
  label: string
  left: number
  right: number
  level: number
  aspect: number
  tilt: number
  tip: number
  hairs: number
  skip: number
  pressure: number
  speed: number
  colors: string[]
  seed: number
  grain: number
  points: { x: number; y: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
