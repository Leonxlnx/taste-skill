export interface Options {
  image: string
  photoFit: string
  zoom: number
  focusX: number
  focusY: number
  title: string
  font: string
  weight: number
  tracking: number
  typeScale: number
  layout: string
  ink: string
  contrast: number
  detailX: number
  detailY: number
  detailSize: number
  pitch: number
  gap: number
  radius: number
  blur: number
  scatter: number
  paper: string
  lighten: number
  fadeSide: string
  fade: number
  seed: number
  reveal: number
  duration: number
  interactive: boolean
  label: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
