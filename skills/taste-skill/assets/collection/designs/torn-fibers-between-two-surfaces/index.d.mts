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
  grain: number
  seed: number
  depth: number
  angle: number
  width: number
  threads: number
  roughness: number
  octaves: number
  broad: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
