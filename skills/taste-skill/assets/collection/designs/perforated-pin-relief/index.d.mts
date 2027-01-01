export interface Options {
  font: string
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  text: string
  mode: string
  mask: string
  weight: number
  threshold: number
  paper: string
  ink: string
  colors: string[]
  shape: string
  label: string
  angle: number
  shear: number
  scale: number
  columns: number
  tips: number
  amount: number
  seed: number
  grain: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
