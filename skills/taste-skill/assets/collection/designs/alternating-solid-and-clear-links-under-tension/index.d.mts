export interface Options {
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
  label: string
  paper: string
  colors: string[]
  links: number
  angle: number
  bend: number
  rotation: number
  opening: number
  straight: number
  thickness: number
  bevel: number
  absorption: number
  index: number
  reflection: number
  softbox: number
  tension: number
  focusX: number
  focusY: number
  glassCenter: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
