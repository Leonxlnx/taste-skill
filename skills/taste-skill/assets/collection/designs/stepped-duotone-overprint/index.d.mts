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
  label: string
  paper: string
  colors: string[]
  steps: number
  stepWidth: number
  stepHeight: number
  exposure: number
  bleach: number
  overlap: number
  creep: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
