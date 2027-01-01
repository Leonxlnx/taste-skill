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
  label: string
  paper: string
  colors: string[]
  studyImage: string
  radius: number
  feather: number
  texture: number
  reach: number
  colorMix: number
  rotate: number
  life: number
  guide: boolean
  speed: number
  seed: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
