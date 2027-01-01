export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  items: { name: string; src: string }[]
  speed: number
  columns: number
  glyphs: string
  gamma: number
  threshold: number
  glow: number
  paper: string
  colors: string[]
  scale: number
  label: string
  weight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
