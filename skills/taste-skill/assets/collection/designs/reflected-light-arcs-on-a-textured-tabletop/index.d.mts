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
  seed: number
  grain: number
  scale: number
  strength: number
  speed: number
  paper: string
  colors: string[]
  label: string
  radius: number
  depth: number
  band: number
  polish: number
  inclination: number
  scatter: number
  shine: number
  shift: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
