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
  paper: string
  colors: string[]
  label: string
  items: { name: string; src: string }[]
  centerImage: string
  spacing: number
  glyph: number
  radius: number
  amplitude: number
  lobes: number
  light: number
  refraction: number
  expansion: number
  tone: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
