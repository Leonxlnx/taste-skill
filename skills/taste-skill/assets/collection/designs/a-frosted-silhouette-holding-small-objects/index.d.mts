export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  items: { src: string; x: number; y: number; size: number; angle: number; depth: number; tint: string; enamel: boolean }[]
  mask: string
  threshold: number
  fillHoles: boolean
  transparent: boolean
  scale: number
  frost: number
  lightAngle: number
  tint: number
  refraction: number
  glint: number
  margin: number
  travel: number
  grain: number
  seed: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
