export interface Options {
  image: string
  maskImage: string
  fit: string
  focusX: number
  focusY: number
  faceLevel: number
  zoom: number
  items: { name: string; unit: string; samples: string }[]
  labels: string
  initial: number
  locale: string
  precision: number
  label: string
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  panel: string
  opacity: number
  opaque: boolean
  radius: number
  level: number
  tilt: number
  depth: number
  size: number
  weight: number
  duration: number
  follow: boolean
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
