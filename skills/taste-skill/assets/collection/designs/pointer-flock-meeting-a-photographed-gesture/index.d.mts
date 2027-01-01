export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  speed: number
  seed: number
  signal: string
  symbolImage: string
  count: number
  spread: number
  size: number
  gap: number
  angle: number
  mirror: boolean
  photoFlip: boolean
  photoScale: number
  anchorX: number
  anchorY: number
  targetX: number
  targetY: number
  response: number
  exposure: number
  grayscale: boolean
  blackMatte: boolean
  accent: boolean
  flutter: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
