export interface Options {
  image: string
  backImage: string
  label: string
  alt: string
  originalLabel: string
  proofLabel: string
  unavailable: string
  zoom: number
  focusX: number
  focusY: number
  rearZoom: number
  rearX: number
  rearY: number
  pointerX: number
  vertical: boolean
  reverse: boolean
  showGrip: boolean
  gripAt: number
  lag: number
  speed: number
  paper: string
  ink: string
  colors: string[]
  pixelSize: number
  dither: number
  contrast: number
  exposure: number
  tileSize: number
  checkers: number
  slant: number
  wave: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
