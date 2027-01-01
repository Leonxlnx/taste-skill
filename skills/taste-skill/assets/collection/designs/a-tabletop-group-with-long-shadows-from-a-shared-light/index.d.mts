export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  items: { src: string; size: number; tilt: number; elevation: number }[]
  span: number
  radius: number
  clearance: number
  distance: number
  softness: number
  contrast: number
  lightX: number
  lightY: number
  cords: number
  seed: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
