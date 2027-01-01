export interface Options {
  image: string
  media: string
  backdropOpacity: number
  backdropX: number
  backdropY: number
  imageScale: number
  centerX: number
  centerY: number
  rotation: number
  threshold: number
  paper: string
  colors: string[]
  count: number
  step: number
  scale: number
  depth: number
  softness: number
  fade: number
  phase: number
  angle: number
  strength: number
  contact: number
  grain: number
  seed: number
  speed: number
  duration: number
  interactive: boolean
  label: string
  errorLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
