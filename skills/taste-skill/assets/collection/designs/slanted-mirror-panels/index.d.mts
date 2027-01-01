export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  items: { name: string; src: string }[]
  paper: string
  colors: string[]
  panels: number
  angle: number
  contrast: number
  floor: number
  rearSize: number
  reflection: number
  size: number
  breakup: number
  depth: number
  tilt: number
  tint: number
  seed: number
  grain: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
