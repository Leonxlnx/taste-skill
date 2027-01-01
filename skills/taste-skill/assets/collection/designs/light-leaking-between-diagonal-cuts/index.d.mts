export interface Options {
  paper: string
  colors: string[]
  width: number
  count: number
  angle: number
  offset: number
  reach: number
  centerX: number
  centerY: number
  attenuation: number
  groove: number
  clearWidth: number
  clearHeight: number
  grain: number
  scale: number
  seed: number
  speed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
