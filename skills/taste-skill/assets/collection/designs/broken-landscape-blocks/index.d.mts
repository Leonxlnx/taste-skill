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
  maps: string[]
  weights: number[]
  scale: number
  edge: number
  reveal: number
  seed: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
