export interface Options {
  image: string
  depth: { src: string }
  alt: string
  paper: string
  focusX: number
  focusY: number
  pivotX: number
  pivotY: number
  radius: number
  decay: number
  twist: number
  haze: number
  protectSky: number
  overscan: number
  grain: number
  seed: number
  drift: boolean
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
