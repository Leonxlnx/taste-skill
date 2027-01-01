export interface Options {
  duration: number
  brush: number
  follow: boolean
  drift: boolean
  paper: string
  colors: string[]
  pitch: number
  cloudScale: number
  contrast: number
  spread: number
  angle: number
  grain: number
  seed: number
  scale: number
  speed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
