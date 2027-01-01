export interface Options {
  font: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  opened: boolean
  heroImage: string
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; x: number; y: number }[]
  cloud: number
  elevation: number
  photo: number
  radius: number
  seed: number
  speed: number
  labels: boolean
  skyOnly: boolean
  clearSky: boolean
  travel: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
