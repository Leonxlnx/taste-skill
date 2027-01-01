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
  beam: string
  lenses: { radius: number; coating: number; channel: number }[]
  aperture: number
  height: number
  waist: number
  tilt: number
  perspective: number
  fan: number
  spread: number
  pairs: number
  filament: number
  opacity: number
  glass: number
  rim: number
  light: number
  lights: number
  seed: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
