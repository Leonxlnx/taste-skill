export interface Options {
  image: string
  shape: string
  aperture: number
  zoom: number
  focusX: number
  focusY: number
  paper: string
  spill: number
  softness: number
  lean: number
  elevation: number
  grain: number
  seed: number
  interactive: boolean
  label: string
  topLight: number
  topFalloff: number
  rightLight: number
  rightFalloff: number
  bottomLight: number
  bottomFalloff: number
  leftLight: number
  leftFalloff: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
