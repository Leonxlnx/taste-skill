export interface Options {
  font: string
  captionFont: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  ink: string
  brand: string
  caption: string
  weight: number
  frontImage: string
  maskImage: string
  mark: string
  scale: number
  aspect: number
  angle: number
  tilt: number
  band: number
  radius: number
  inset: number
  bleed: number
  grain: number
  seed: number
  shine: number
  depth: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
