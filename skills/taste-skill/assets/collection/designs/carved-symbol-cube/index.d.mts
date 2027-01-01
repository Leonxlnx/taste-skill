export interface Options {
  font: string
  image: string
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
  text: string
  mode: string
  mask: string
  threshold: number
  weight: number
  label: string
  paper: string
  colors: string[]
  cut: number
  angle: number
  elevation: number
  bore: number
  rounding: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
