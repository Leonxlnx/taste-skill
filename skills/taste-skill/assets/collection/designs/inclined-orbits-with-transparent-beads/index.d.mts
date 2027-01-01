export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  light: string
  shadow: string
  foil: string
  colors: string[]
  angle: number
  tilt: number
  scale: number
  ringWidth: number
  weight: number
  polish: number
  transmission: number
  grain: number
  speed: number
  fit: boolean
  clearance: number
  seed: number
  specks: number
  belt: number
  tracks: { radius: number; weight: number; band: number }[]
  items: { name: string; track: number; phase: number; rate: number; lift: number; radius: number; channel: number; material: string; collar: number; image: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
