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
  label: string
  paper: string
  ink: string
  colors: string[]
  spacing: number
  deboss: number
  angle: number
  tilt: number
  slices: { at: number }[]
  stroke: number
  stride: number
  speed: number
  rules: boolean
  seed: number
  grain: number
  scale: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
