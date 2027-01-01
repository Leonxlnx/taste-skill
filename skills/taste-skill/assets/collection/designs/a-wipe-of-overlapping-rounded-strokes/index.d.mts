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
  colors: string[]
  ink: string
  label: string
  angle: number
  thickness: number
  overlap: number
  weight: number
  stagger: number
  grain: number
  seed: number
  speed: number
  reverse: boolean
  maskImage: string
  accent: number
  edgeOnly: boolean
  run: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
