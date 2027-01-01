export interface Options {
  image: string
  text: string
  mode: string
  font: string
  weight: number
  tracking: number
  threshold: number
  media: string
  items: { name: string; src: string; frequency: number }[]
  fit: number
  centerX: number
  centerY: number
  rotation: number
  scale: number
  count: number
  gap: number
  scatter: number
  seed: number
  paper: string
  colors: string[]
  originalColor: boolean
  depth: number
  shadow: number
  angle: number
  strength: number
  grain: number
  speed: number
  progress: number
  duration: number
  interactive: boolean
  label: string
  errorLabel: string
  bevel: number
  minimum: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
