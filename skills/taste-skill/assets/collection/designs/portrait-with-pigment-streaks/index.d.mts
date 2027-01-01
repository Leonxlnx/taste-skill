export interface Options {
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
  profile: string
  paper: string
  colors: string[]
  size: number
  position: number
  height: number
  length: number
  spread: number
  strandWidth: number
  breaks: number
  exposure: number
  wind: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
