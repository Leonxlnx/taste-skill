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
  width: number
  height: number
  seed: number
  frequency: number
  clump: number
  pressure: number
  exposure: number
  angle: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
