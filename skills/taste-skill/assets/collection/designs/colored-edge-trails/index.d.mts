export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  colors: string[]
  paper: string
  length: number
  angle: number
  size: number
  emission: number
  turn: number
  light: number
  fade: number
  shift: number
  seed: number
  grain: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
