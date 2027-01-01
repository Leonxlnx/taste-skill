export interface Options {
  image: string
  photoFit: string
  focusX: number
  focusY: number
  photoChannel: string
  layer: string
  text: string
  font: string
  weight: number
  italic: boolean
  tracking: number
  markImage: string
  mask: string
  paper: string
  ink: string
  accent: string
  pitch: number
  angle: number
  contrast: number
  exposure: number
  pressure: number
  scale: number
  rotation: number
  overprint: number
  grain: number
  seed: number
  border: number
  pointerX: number
  pointerY: number
  interactive: boolean
  label: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
