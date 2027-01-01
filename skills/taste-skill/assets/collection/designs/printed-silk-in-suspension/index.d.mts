export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  colors: string[]
  ink: string
  angle: number
  speed: number
  scale: number
  label: string
  hem: number
  folds: number
  swell: number
  light: number
  weave: number
  grain: number
  seed: number
  repeat: number
  elevation: number
  centerImage: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
