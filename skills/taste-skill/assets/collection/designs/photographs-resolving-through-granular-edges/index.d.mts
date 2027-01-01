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
  seed: number
  grain: number
  scale: number
  strength: number
  speed: number
  backImage: string
  rearX: number
  rearY: number
  rearZoom: number
  label: string
  paper: string
  colors: string[]
  particles: number
  coarse: number
  scatter: number
  edge: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
