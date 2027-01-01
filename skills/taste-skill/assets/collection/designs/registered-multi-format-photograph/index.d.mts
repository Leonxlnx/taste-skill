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
  windows: { x: number; y: number; width: number; height: number }[]
  repeat: boolean
  repeatWidth: number
  grid: number
  opacity: number
  registration: number
  line: number
  speed: number
  grain: number
  seed: number
  ellipse: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
