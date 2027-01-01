export interface Options {
  mode: string
  image: string
  photoFit: string
  focusX: number
  focusY: number
  text: string
  font: string
  weight: number
  tracking: number
  typeScale: number
  lineSpan: number
  ink: string
  paper: string
  overlayInk: string
  scale: number
  aspect: number
  roundness: number
  angle: number
  curvature: number
  refraction: number
  dispersion: number
  bevel: number
  flutes: number
  fluteDepth: number
  sheen: number
  shadow: number
  tint: string
  interactive: boolean
  returnHome: boolean
  pointerX: number
  pointerY: number
  lag: number
  speed: number
  label: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
