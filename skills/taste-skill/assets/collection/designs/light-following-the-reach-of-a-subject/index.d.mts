export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  label: string
  colors: string[]
  width: number
  bloom: number
  opacity: number
  exposure: number
  zoom: number
  focusX: number
  focusY: number
  speed: number
  seed: number
  grain: number
  points: { x: number; y: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
