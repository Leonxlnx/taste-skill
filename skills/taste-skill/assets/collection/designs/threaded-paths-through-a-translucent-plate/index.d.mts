export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  light: string
  shadow: string
  colors: string[]
  glass: string
  metal: string
  accent: string
  shape: string
  width: number
  depth: number
  corner: number
  thickness: number
  bevel: number
  aperture: number
  outline: { x: number; y: number }[]
  sockets: { x: number; y: number; bore: number; thread: boolean; channel: number; upper: number; lower: number; lean: number; phase: number; profile: string; image: string }[]
  angle: number
  elevation: number
  roll: number
  scale: number
  frost: number
  blur: number
  polish: number
  grain: number
  strand: number
  weight: number
  length: number
  joints: number
  sway: number
  speed: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
