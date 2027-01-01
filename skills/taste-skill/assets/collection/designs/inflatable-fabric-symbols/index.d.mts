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
  colors: string[]
  text: string
  otherText: string
  mode: string
  mask: string
  secondImage: string
  threshold: number
  weight: number
  angle: number
  inflation: number
  wrinkles: number
  thread: number
  space: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
