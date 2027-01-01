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
  label: string
  lines: number
  position: number
  baseline: number
  tilt: number
  relief: number
  softness: number
  scale: number
  fade: number
  light: number
  speed: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
