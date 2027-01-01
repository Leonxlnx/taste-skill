export interface Options {
  mode: string
  image: string
  mask: string
  threshold: number
  text: string
  font: string
  weight: number
  tracking: number
  label: string
  paper: string
  transparent: boolean
  colors: string[]
  scale: number
  angle: number
  crease: number
  bend: number
  offset: number
  brushing: number
  bevel: number
  grain: number
  strength: number
  shadow: number
  seed: number
  follow: boolean
  pointerX: number
  pointerY: number
  lag: number
  returnHome: boolean
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
