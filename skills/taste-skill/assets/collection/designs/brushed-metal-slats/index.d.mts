export interface Options {
  paper: string
  colors: string[]
  pitch: number
  angle: number
  joint: number
  stagger: number
  focus: number
  lightY: number
  blur: number
  amber: number
  grain: number
  speed: number
  seed: number
  scale: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
