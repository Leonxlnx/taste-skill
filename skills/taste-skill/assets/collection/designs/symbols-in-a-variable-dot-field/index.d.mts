export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  items: { name: string; src: string; glyph: string }[]
  count: number
  scale: number
  weight: number
  minRadius: number
  maxRadius: number
  decay: number
  angle: number
  speed: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
