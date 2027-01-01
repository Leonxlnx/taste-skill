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
  tilt: number
  offset: number
  tear: number
  paint: number
  grain: number
  speed: number
  seed: number
  sections: { left: number; right: number; slant: number; y: number; tint: boolean }[]
  brush: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
