export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  speed: number
  scale: number
  angle: number
  turns: number
  girth: number
  tilt: number
  taper: number
  flare: number
  glow: number
  seed: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
