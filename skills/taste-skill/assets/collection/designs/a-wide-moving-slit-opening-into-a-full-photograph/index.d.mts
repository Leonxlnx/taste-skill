export interface Options {
  /** Use a fixed camera when the foreground and background are the same exposure. */
  registered?: boolean
  image: string
  zoom: number
  focusX: number
  focusY: number
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  backImage: string
  rearX: number
  rearY: number
  rearZoom: number
  label: string
  paper: string
  colors: string[]
  slit: number
  drift: number
  speed: number
  seed: number
  lineWidth: number
  noise: number
  route: { x: number; y: number }[]
  trace: boolean
  rotatePortrait: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
