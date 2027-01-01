export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  items: { image: string; path: string; stroke: number; device: number; tilt: number; size: number; focusX: number; focusY: number }[]
  frames: { src: string; aspect: number; x: number; y: number; width: number; height: number; radius: number }[]
  relief: number
  bevel: number
  emboss: number
  gloss: number
  drift: number
  angle: number
  gap: number
  shade: number
  rounding: number
  symbolOnly: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
