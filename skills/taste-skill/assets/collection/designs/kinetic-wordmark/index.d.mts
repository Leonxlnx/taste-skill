export interface Options {
  text: string
  font: string
  weight: number
  paper: string
  transparent: boolean
  colors: string[]
  colorBy: string
  token: string
  image: string
  path: string
  tint: boolean
  markSize: number
  angle: number
  variation: number
  gap: number
  wordSpace: number
  baseline: number
  safeTop: number
  inset: number
  scale: number
  fit: string
  seed: number
  strength: number
  speed: number
  lift: number
  interactive: boolean
  label: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
