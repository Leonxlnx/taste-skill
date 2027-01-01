export interface Options {
  image: string
  text: string
  mode: string
  font: string
  weight: number
  tracking: number
  ink: string
  threshold: number
  tint: boolean
  media: string
  backdropX: number
  backdropY: number
  backdropOpacity: number
  fit: number
  centerX: number
  centerY: number
  rotation: number
  progress: number
  rise: number
  tilt: number
  front: number
  back: number
  refraction: number
  absorption: number
  shine: number
  wake: number
  phase: number
  paper: string
  colors: string[]
  angle: number
  scale: number
  strength: number
  grain: number
  seed: number
  speed: number
  duration: number
  interactive: boolean
  label: string
  errorLabel: string
  actionLabel: string
  instructions: string
  screenPrint: boolean
  openSky: boolean
  hatches: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
