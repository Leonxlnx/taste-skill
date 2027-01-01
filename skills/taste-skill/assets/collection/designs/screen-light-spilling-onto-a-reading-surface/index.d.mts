export interface Options {
  font: string
  captionFont: string
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  weight: number
  speed: number
  seed: number
  grain: number
  spread: number
  glow: number
  height: number
  width: number
  depth: number
  content: { text: string }[]
  caption: string
  lineHeight: number
  scale: number
  sampling: number
  tint: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
