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
  paper: string
  colors: string[]
  label: string
  maskImage: string
  outline: string
  viewWidth: number
  viewHeight: number
  spacing: number
  angle: number
  screen: number
  density: number
  shift: number
  edge: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
