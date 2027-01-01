export interface Options {
  font: string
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
  text: string
  mode: string
  mask: string
  threshold: number
  weight: number
  label: string
  paper: string
  colors: string[]
  angle: number
  bevel: number
  shine: number
  pitch: number
  scanRange: number
  ring: number
  thickness: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
