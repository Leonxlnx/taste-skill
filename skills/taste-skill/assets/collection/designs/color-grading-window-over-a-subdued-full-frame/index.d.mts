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
  ink: string
  colors: string[]
  leftSaturation: number
  rightSaturation: number
  leftExposure: number
  rightExposure: number
  cast: number
  outside: number
  aperture: number
  inset: number
  radius: number
  divider: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
