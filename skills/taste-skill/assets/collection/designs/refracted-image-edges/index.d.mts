export interface Options {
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
  items: { src: string; x: number; y: number; radius: number; angle: number; name: string }[]
  start: number
  strip: number
  stretch: number
  split: number
  bow: number
  spacing: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
