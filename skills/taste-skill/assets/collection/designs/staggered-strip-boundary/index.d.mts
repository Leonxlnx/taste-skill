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
  label: string
  paper: string
  colors: string[]
  count: number
  stagger: number
  edge: number
  phase: number
  showMedia: boolean
  reverse: boolean
  grain: number
  speed: number
  seed: number
  cutout: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
