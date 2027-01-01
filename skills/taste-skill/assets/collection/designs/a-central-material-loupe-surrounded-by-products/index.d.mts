export interface Options {
  font: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  items: { src: string; name: string; profile: string; x: number; y: number; radius: number; angle: number; focusX: number; focusY: number; detail: string }[]
  size: number
  diameter: number
  shadow: number
  zoom: number
  orbit: number
  backlight: number
  hover: boolean
  fontWeight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
