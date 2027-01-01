export interface Options {
  font: string
  captionFont: string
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
  ink: string
  colors: string[]
  secondImage: string
  leftTitle: string
  rightTitle: string
  issue: string
  weight: number
  spacing: number
  split: number
  radius: number
  ripple: number
  feather: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
