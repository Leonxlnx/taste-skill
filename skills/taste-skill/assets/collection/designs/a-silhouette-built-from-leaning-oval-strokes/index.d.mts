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
  angle: number
  count: number
  width: number
  travel: number
  speed: number
  compression: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
