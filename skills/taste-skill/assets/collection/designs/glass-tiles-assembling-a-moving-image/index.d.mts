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
  columns: number
  rows: number
  curve: number
  tip: number
  fill: number
  scale: number
  distance: number
  scatter: number
  spin: number
  seed: number
  speed: number
  shine: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
