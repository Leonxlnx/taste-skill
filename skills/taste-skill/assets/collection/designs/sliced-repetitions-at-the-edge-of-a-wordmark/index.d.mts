export interface Options {
  font: string
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  text: string
  mode: string
  mask: string
  weight: number
  threshold: number
  label: string
  paper: string
  colors: string[]
  scale: number
  speed: number
  levels: number
  start: number
  depth: number
  gap: number
  compress: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
