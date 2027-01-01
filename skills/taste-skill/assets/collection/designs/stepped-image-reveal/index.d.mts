export interface Options {
  image: string
  backImage: string
  label: string
  action: string
  paper: string
  transparent: boolean
  opening: number
  side: string
  high: string
  steps: number
  slope: number
  depth: number
  bands: number
  profile: number
  shift: number
  focusX: number
  focusY: number
  zoom: number
  backX: number
  backY: number
  backZoom: number
  duration: number
  interactive: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
