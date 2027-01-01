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
  width: number
  spacing: number
  copies: number
  lift: number
  reach: number
  opacity: number
  roll: number
  reverse: boolean
  velocity: boolean
  seed: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
