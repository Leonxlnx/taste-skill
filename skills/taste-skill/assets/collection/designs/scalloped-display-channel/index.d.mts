export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  ink: string
  colors: string[]
  label: string
  items: { name: string; src: string; angle: number; position: number; size: number }[]
  scale: number
  depth: number
  rate: number
  entrance: number
  exit: number
  profile: number
  wave: number
  speed: number
  seed: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
