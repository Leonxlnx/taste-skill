export interface Options {
  font: string
  image: string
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
  ink: string
  title: string
  weight: number
  spacing: number
  colors: string[]
  radius: number
  facets: number
  distortion: number
  rim: number
  tilt: number
  position: number
  level: number
  product: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
