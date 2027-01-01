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
  count: number
  angle: number
  spread: number
  tilt: number
  tint: number
  thickness: number
  radius: number
  refraction: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
